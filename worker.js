const LEAD_PREFIX = 'lead:';
const MAX_BODY_BYTES = 64 * 1024;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers
    }
  });
}

async function readBody(request) {
  if (!request.body) return new Uint8Array();

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new HttpError(413, 'Request body is too large.');
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

async function parseSubmission(request) {
  const contentType = request.headers.get('content-type') || '';
  const body = await readBody(request);

  if (contentType.toLowerCase().startsWith('application/json')) {
    let data;
    try {
      data = JSON.parse(new TextDecoder().decode(body));
    } catch {
      throw new HttpError(400, 'Request body must contain valid JSON.');
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new HttpError(400, 'Request body must be an object.');
    }
    return data;
  }

  if (
    contentType.toLowerCase().startsWith('multipart/form-data') ||
    contentType.toLowerCase().startsWith('application/x-www-form-urlencoded')
  ) {
    let form;
    try {
      const boundedRequest = new Request(request.url, {
        method: 'POST',
        headers: { 'Content-Type': contentType },
        body
      });
      form = await boundedRequest.formData();
    } catch {
      throw new HttpError(400, 'Request body contains invalid form data.');
    }

    const data = {};
    for (const field of [
      'ref',
      'name',
      'phone',
      'email',
      'location',
      'scope',
      'selected_brief_items',
      'estimator_summary',
      'notes',
      'attachment_name'
    ]) {
      const value = form.get(field);
      if (typeof value === 'string') data[field] = value;
    }

    const uploadedFile = form.get('boq_file');
    if (
      !data.attachment_name &&
      uploadedFile &&
      typeof uploadedFile.name === 'string'
    ) {
      data.attachment_name = uploadedFile.name;
    }
    return data;
  }

  throw new HttpError(415, 'Use JSON or form data to submit an inquiry.');
}

function readText(data, field, maxLength, required = false) {
  const value = data[field];
  if (value == null && !required) return '';
  if (typeof value !== 'string') {
    throw new HttpError(400, `The ${field} field must be text.`);
  }

  const text = value.trim();
  if (text.length > maxLength) {
    throw new HttpError(400, `The ${field} field is too long.`);
  }
  if (required && !text) {
    throw new HttpError(400, `The ${field} field is required.`);
  }
  return text;
}

function normalizeLead(data) {
  const ref = readText(data, 'ref', 64, true);
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(ref)) {
    throw new HttpError(400, 'The ref field contains invalid characters.');
  }

  const lead = {
    ref,
    name: readText(data, 'name', 200, true),
    phone: readText(data, 'phone', 60, true),
    email: readText(data, 'email', 254, true),
    location: readText(data, 'location', 200, true),
    scope: readText(data, 'scope', 300),
    selected_brief_items: readText(data, 'selected_brief_items', 8000),
    estimator_summary: readText(data, 'estimator_summary', 1000),
    notes: readText(data, 'notes', 5000),
    attachment_name: readText(data, 'attachment_name', 255),
    submittedAt: new Date().toISOString()
  };

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  lead.attachment_name = lead.attachment_name.replace(/[\\/\u0000-\u001f]/g, '');
  return lead;
}

async function submitInquiry(request, env) {
  if (!env.FIRSTLINE_LEADS) {
    return jsonResponse({ ok: false, error: 'Lead storage is unavailable.' }, 503);
  }

  try {
    const lead = normalizeLead(await parseSubmission(request));
    const key = `${LEAD_PREFIX}${Date.now()}:${lead.ref}`;
    await env.FIRSTLINE_LEADS.put(key, JSON.stringify(lead));
    return jsonResponse({ ok: true, ref: lead.ref });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, error: error.message }, error.status);
    }
    console.error('Unable to save BOQ inquiry.', error);
    return jsonResponse({ ok: false, error: 'Unable to save the inquiry.' }, 500);
  }
}

function constantTimeEqual(left, right) {
  const encoder = new TextEncoder();
  const leftBytes = encoder.encode(left);
  const rightBytes = encoder.encode(right);
  let difference = leftBytes.length ^ rightBytes.length;
  const length = Math.max(leftBytes.length, rightBytes.length);

  for (let index = 0; index < length; index += 1) {
    difference |= (leftBytes[index] || 0) ^ (rightBytes[index] || 0);
  }
  return difference === 0;
}

function isAuthorized(request, passcode) {
  const match = (request.headers.get('authorization') || '').match(
    /^Basic\s+([A-Za-z0-9+/]+={0,2})$/i
  );
  if (!match) return false;

  try {
    const binary = atob(match[1]);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const credentials = new TextDecoder().decode(bytes);
    const separator = credentials.indexOf(':');
    if (separator < 0 || credentials.slice(0, separator) !== 'admin') return false;
    return constantTimeEqual(credentials.slice(separator + 1), passcode);
  } catch {
    return false;
  }
}

async function readLeads(kv) {
  const keys = [];
  let cursor;

  do {
    const page = await kv.list({
      prefix: LEAD_PREFIX,
      limit: 1000,
      ...(cursor ? { cursor } : {})
    });
    keys.push(...page.keys.map((key) => key.name));
    if (page.list_complete) break;
    if (!page.cursor) throw new Error('KV returned an incomplete page without a cursor.');
    cursor = page.cursor;
  } while (true);

  const leads = [];
  for (let offset = 0; offset < keys.length; offset += 100) {
    const batch = keys.slice(offset, offset + 100);
    const values = await kv.get(batch, 'json');
    leads.push(...batch.map((key) => values.get(key)));
  }
  return leads
    .filter((lead) => lead && typeof lead === 'object')
    .sort((left, right) => Date.parse(right.submittedAt) - Date.parse(left.submittedAt));
}

function csvCell(value) {
  const text = value == null ? '' : String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

async function listLeads(request, env) {
  if (!env.ADMIN_PASSCODE || env.ADMIN_PASSCODE.length < 16) {
    return jsonResponse(
      { ok: false, error: 'Admin access is not configured. Set a passcode of at least 16 characters.' },
      503
    );
  }

  if (!isAuthorized(request, env.ADMIN_PASSCODE)) {
    return jsonResponse(
      { ok: false, error: 'Unauthorized' },
      401,
      { 'WWW-Authenticate': 'Basic realm="Firstline leads", charset="UTF-8"' }
    );
  }

  if (!env.FIRSTLINE_LEADS) {
    return jsonResponse({ ok: false, error: 'Lead storage is unavailable.' }, 503);
  }

  try {
    const leads = await readLeads(env.FIRSTLINE_LEADS);
    if (new URL(request.url).searchParams.get('format') === 'csv') {
      const columns = [
        'ref',
        'name',
        'phone',
        'email',
        'location',
        'scope',
        'selected_brief_items',
        'estimator_summary',
        'notes',
        'attachment_name',
        'submittedAt'
      ];
      const rows = [
        columns.map(csvCell).join(','),
        ...leads.map((lead) => columns.map((column) => csvCell(lead[column])).join(','))
      ];
      return new Response(`\uFEFF${rows.join('\r\n')}`, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="firstline-leads.csv"',
          'Cache-Control': 'no-store'
        }
      });
    }

    return jsonResponse({ ok: true, leads });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, error: error.message }, error.status);
    }
    console.error('Unable to read BOQ inquiries.', error);
    return jsonResponse({ ok: false, error: 'Unable to retrieve leads.' }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/inquiry') {
      if (request.method !== 'POST') {
        return jsonResponse(
          { ok: false, error: 'Method not allowed.' },
          405,
          { Allow: 'POST' }
        );
      }
      return submitInquiry(request, env);
    }

    if (url.pathname === '/api/leads') {
      if (request.method !== 'GET') {
        return jsonResponse(
          { ok: false, error: 'Method not allowed.' },
          405,
          { Allow: 'GET' }
        );
      }
      return listLeads(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};
