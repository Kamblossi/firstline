const LEAD_PREFIX = 'lead:';
const MAX_BODY_BYTES = 64 * 1024;
const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
const ALLOWED_MEDIA_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf'
]);
const LEAD_STATUSES = ['New', 'Quoted', 'Won'];
const CATALOG_COLUMNS = [
  'id',
  'sku_code',
  'category',
  'name',
  'unit',
  'unit_price_kes',
  'description',
  'image_url',
  'active',
  'created_at',
  'badge',
  'tags_json'
];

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

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function parseSelectedBriefItems(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== 'string' || !value.trim()) return [];

  const text = value.trim();
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    // Existing submissions store these items as a pipe-delimited string.
  }

  return text.split(/\s+\|\s+|\r?\n/).map((item) => item.trim()).filter(Boolean);
}

function buildBriefEmailHtml(inquiry, origin) {
  const selectedItems = parseSelectedBriefItems(inquiry.selected_brief_items);
  const attachmentUrl = inquiry.attachment_url && inquiry.attachment_url.startsWith('/media/')
    ? `${origin}${inquiry.attachment_url}`
    : '';
  const itemList = selectedItems.length
    ? selectedItems.map((item) => `<li style="padding:8px 0;border-bottom:1px solid #e8edf2;">${escapeHtml(item)}</li>`).join('')
    : '<li style="padding:8px 0;">No items selected.</li>';

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#f4f7fa;color:#182637;font:15px/1.5 Arial,sans-serif;">
  <div style="max-width:680px;margin:0 auto;background:#fff;border:1px solid #dce3eb;border-radius:12px;overflow:hidden;">
    <header style="padding:22px 26px;background:#132238;color:#fff;">
      <div style="font-size:12px;letter-spacing:2px;color:#d9c39d;">FIRSTLINE INTERIORS · PROJECT BRIEF</div>
      <h1 style="margin:8px 0 2px;font-size:23px;">${escapeHtml(inquiry.ref)}</h1>
      <div style="color:#dbe3ec;font-size:13px;">Submitted ${escapeHtml(inquiry.submitted_at)}</div>
    </header>
    <main style="padding:24px 26px;">
      <h2 style="margin:0 0 12px;color:#132238;font-size:17px;">Client &amp; Site Details</h2>
      <table role="presentation" style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;width:34%;">Client</td><td style="padding:7px 0;"><strong>${escapeHtml(inquiry.name)}</strong></td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Phone</td><td style="padding:7px 0;">${escapeHtml(inquiry.phone)}</td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Email</td><td style="padding:7px 0;">${escapeHtml(inquiry.email)}</td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Project location</td><td style="padding:7px 0;">${escapeHtml(inquiry.location)}</td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Scope</td><td style="padding:7px 0;">${escapeHtml(inquiry.scope || 'Not specified')}</td></tr>
      </table>
      <section style="margin-top:22px;">
        <h2 style="margin:0 0 10px;color:#132238;font-size:17px;">Estimator Summary</h2>
        <div style="padding:14px 16px;background:#f4f7fa;border-left:3px solid #c49b58;border-radius:4px;white-space:pre-wrap;">${escapeHtml(inquiry.estimator_summary || 'No estimator summary provided.')}</div>
      </section>
      <section style="margin-top:22px;">
        <h2 style="margin:0 0 8px;color:#132238;font-size:17px;">Selected Brief Items</h2>
        <ul style="margin:0;padding-left:22px;">${itemList}</ul>
      </section>
      <section style="margin-top:22px;">
        <h2 style="margin:0 0 8px;color:#132238;font-size:17px;">Project Notes</h2>
        <div style="white-space:pre-wrap;">${escapeHtml(inquiry.notes || 'No additional notes.')}</div>
      </section>
      ${attachmentUrl ? `<p style="margin:22px 0 0;"><a href="${escapeHtml(attachmentUrl)}" style="display:inline-block;padding:10px 15px;background:#132238;color:#fff;text-decoration:none;border-radius:6px;">Open project attachment${inquiry.attachment_name ? `: ${escapeHtml(inquiry.attachment_name)}` : ''}</a></p>` : ''}
    </main>
  </div>
</body>
</html>`;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

async function sendBriefNotification(inquiry, origin, env) {
  if (!env.RESEND_API_KEY) {
    console.warn('Inquiry email skipped because RESEND_API_KEY is not configured.');
    return;
  }

  const payload = {
    from: env.BRIEF_FROM_EMAIL || 'Firstline Interiors <onboarding@resend.dev>',
    to: ['projects@firstlineinteriors.co.ke'],
    subject: `New Firstline Interiors Project Brief: ${inquiry.ref}`,
    html: buildBriefEmailHtml(inquiry, origin)
  };

  if (inquiry.attachment_url && inquiry.attachment_url.startsWith('/media/')) {
    const match = inquiry.attachment_url.match(
      /^\/media\/(briefs\/[0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119})$/
    );
    if (match && !env.MEDIA) {
      console.error('Media storage is unavailable for inquiry email attachment.');
    } else if (match) {
      try {
        const object = await env.MEDIA.get(match[1]);
        if (object) {
          if (object.size > MAX_MEDIA_BYTES) {
            console.error('Inquiry attachment exceeds the email attachment size limit.');
          } else {
            payload.attachments = [{
              filename: inquiry.attachment_name || match[1].split('/').pop(),
              content: arrayBufferToBase64(await object.arrayBuffer()),
              content_type: object.httpMetadata && object.httpMetadata.contentType
                ? object.httpMetadata.contentType
                : 'application/octet-stream'
            }];
          }
        } else {
          console.error('Inquiry attachment was not found in R2.');
        }
      } catch (error) {
        console.error('Unable to retrieve inquiry attachment for email.', error);
      }
    }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 1000);
      console.error('Resend rejected the inquiry email.', response.status, details);
    }
  } catch (error) {
    console.error('Unable to send inquiry email through Resend.', error);
  }
}

function methodNotAllowed(allow) {
  return jsonResponse(
    { ok: false, error: 'Method not allowed.' },
    405,
    { Allow: allow }
  );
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

async function parseJsonBody(request) {
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'Use application/json for this request.');
  }

  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(await readBody(request)));
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'Request body must contain valid JSON.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new HttpError(400, 'Request body must be an object.');
  }
  return data;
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
      'attachment_name',
      'attachment_url'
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
    attachment_url: readText(data, 'attachment_url', 2048),
    submitted_at: new Date().toISOString()
  };

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  lead.attachment_name = lead.attachment_name.replace(/[\\/\u0000-\u001f]/g, '');
  if (lead.attachment_url && !/^\/media\/briefs\/[0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(lead.attachment_url)) {
    throw new HttpError(400, 'The attachment_url field is invalid.');
  }
  return lead;
}

async function submitInquiry(request, env, ctx) {
  if (!env.DB || !env.FIRSTLINE_LEADS) {
    return jsonResponse(
      { ok: false, error: 'Inquiry storage is unavailable.' },
      503
    );
  }

  let lead;
  try {
    lead = normalizeLead(await parseSubmission(request));
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, error: error.message }, error.status);
    }
    console.error('Unable to parse BOQ inquiry.', error);
    return jsonResponse({ ok: false, error: 'Unable to process the inquiry.' }, 500);
  }

  const id = crypto.randomUUID();
  try {
    await env.DB.prepare(
      `INSERT INTO inquiries (
        id, ref, name, phone, email, location, scope, selected_brief_items,
        estimator_summary, notes, attachment_name, attachment_url, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        lead.ref,
        lead.name,
        lead.phone,
        lead.email,
        lead.location,
        lead.scope,
        lead.selected_brief_items,
        lead.estimator_summary,
        lead.notes,
        lead.attachment_name,
        lead.attachment_url,
        lead.submitted_at
      )
      .run();
  } catch (error) {
    if (String(error && error.message).includes('UNIQUE constraint failed')) {
      return jsonResponse(
        { ok: false, error: 'This inquiry reference has already been submitted.' },
        409
      );
    }
    console.error('Unable to insert BOQ inquiry into D1.', error);
    return jsonResponse({ ok: false, error: 'Unable to save the inquiry.' }, 500);
  }

  try {
    await env.FIRSTLINE_LEADS.put(
      `${LEAD_PREFIX}${Date.now()}:${lead.ref}`,
      JSON.stringify({
        ...lead,
        id,
        status: 'New',
        submittedAt: lead.submitted_at
      })
    );
  } catch (error) {
    console.error('D1 inquiry saved but KV redundancy write failed.', error);
    return jsonResponse(
      {
        ok: false,
        ref: lead.ref,
        error: 'Inquiry was saved to the CRM, but the KV backup failed. Contact Firstline with this reference.'
      },
      503
    );
  }

  ctx.waitUntil(sendBriefNotification(lead, new URL(request.url).origin, env));
  return jsonResponse({ ok: true, ref: lead.ref });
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

function requireAdmin(request, env) {
  if (!env.ADMIN_PASSCODE || env.ADMIN_PASSCODE.length < 16) {
    return jsonResponse(
      { ok: false, error: 'Admin access is not configured. Set ADMIN_PASSCODE to at least 16 characters.' },
      503
    );
  }
  if (!isAuthorized(request, env.ADMIN_PASSCODE)) {
    return jsonResponse(
      { ok: false, error: 'Unauthorized' },
      401,
      { 'WWW-Authenticate': 'Basic realm="Firstline admin", charset="UTF-8"' }
    );
  }
  return null;
}

function requireSameOrigin(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return jsonResponse({ ok: false, error: 'Cross-origin admin updates are not allowed.' }, 403);
  }
  return null;
}

function csvCell(value) {
  const text = value == null ? '' : String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

function csvResponse(columns, rows, filename) {
  const lines = [
    columns.map(csvCell).join(','),
    ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(','))
  ];
  return new Response(`\uFEFF${lines.join('\r\n')}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store'
    }
  });
}

async function readKvLeads(kv) {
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

async function handleKvLeads(request, env) {
  if (!env.FIRSTLINE_LEADS) {
    return jsonResponse({ ok: false, error: 'Lead storage is unavailable.' }, 503);
  }
  try {
    const leads = await readKvLeads(env.FIRSTLINE_LEADS);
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
        'attachment_url',
        'submittedAt'
      ];
      return csvResponse(columns, leads, 'firstline-leads-kv.csv');
    }
    return jsonResponse({ ok: true, leads });
  } catch (error) {
    console.error('Unable to read KV inquiries.', error);
    return jsonResponse({ ok: false, error: 'Unable to retrieve leads.' }, 500);
  }
}

async function handlePublicCatalog(request, env) {
  if (request.method !== 'GET') return methodNotAllowed('GET');
  if (!env.DB) return jsonResponse({ ok: false, error: 'Catalog is unavailable.' }, 503);
  try {
    const { results } = await env.DB.prepare(
      `SELECT sku_code, category, name, unit, unit_price_kes, description,
        image_url, badge, tags_json
       FROM catalog_skus
       WHERE active = 1
       ORDER BY category, name`
    ).all();
    return jsonResponse({ ok: true, catalog: results });
  } catch (error) {
    console.error('Unable to read public catalog from D1.', error);
    return jsonResponse({ ok: false, error: 'Catalog is unavailable.' }, 500);
  }
}

function adminHtmlResponse() {
  return new Response(ADMIN_HTML, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' https: data: blob:"
    }
  });
}

function validatedStatus(value) {
  if (!LEAD_STATUSES.includes(value)) {
    throw new HttpError(400, 'Status must be New, Quoted, or Won.');
  }
  return value;
}

async function adminLeads(request, env, exportCsv = false) {
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  const status = new URL(request.url).searchParams.get('status') || 'All';
  if (status !== 'All' && !LEAD_STATUSES.includes(status)) {
    return jsonResponse({ ok: false, error: 'Invalid lead status filter.' }, 400);
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT id, ref, name, phone, email, location, scope, selected_brief_items,
        estimator_summary, notes, attachment_name, attachment_url, status,
        admin_notes, submitted_at
       FROM inquiries
       WHERE (? = 'All' OR status = ?)
       ORDER BY submitted_at DESC
       LIMIT 1000`
    )
      .bind(status, status)
      .all();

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
      'attachment_url',
      'status',
      'admin_notes',
      'submitted_at'
    ];
    if (exportCsv) return csvResponse(columns, results, 'firstline-inquiries.csv');
    return jsonResponse({ ok: true, inquiries: results });
  } catch (error) {
    console.error('Unable to read D1 inquiries.', error);
    return jsonResponse({ ok: false, error: 'Unable to retrieve inquiries.' }, 500);
  }
}

async function updateAdminLead(request, env, id) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  try {
    const body = await parseJsonBody(request);
    const status = validatedStatus(body.status);
    const adminNotes = readText(body, 'admin_notes', 5000);
    const result = await env.DB.prepare(
      'UPDATE inquiries SET status = ?, admin_notes = ? WHERE id = ?'
    )
      .bind(status, adminNotes, id)
      .run();
    if (!result.meta || result.meta.changes === 0) {
      return jsonResponse({ ok: false, error: 'Inquiry not found.' }, 404);
    }
    return jsonResponse({ ok: true });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, error: error.message }, error.status);
    }
    console.error('Unable to update D1 inquiry.', error);
    return jsonResponse({ ok: false, error: 'Unable to update inquiry.' }, 500);
  }
}

function normalizeCatalogInput(data, existing = {}) {
  const merged = { ...existing, ...data };
  const skuCode = readText(merged, 'sku_code', 120, true);
  const category = readText(merged, 'category', 120, true);
  const name = readText(merged, 'name', 240, true);
  const unit = readText(merged, 'unit', 40, true);
  const description = readText(merged, 'description', 3000);
  const imageUrl = readText(merged, 'image_url', 2048);
  const badge = readText(merged, 'badge', 120);
  const price = Number(merged.unit_price_kes);
  if (!Number.isSafeInteger(price) || price < 0) {
    throw new HttpError(400, 'Unit price must be a non-negative whole number of KES.');
  }

  let active;
  if (merged.active === true || merged.active === 1 || merged.active === '1') {
    active = 1;
  } else if (merged.active === false || merged.active === 0 || merged.active === '0') {
    active = 0;
  } else {
    throw new HttpError(400, 'Active must be true or false.');
  }

  let tags;
  try {
    tags = typeof merged.tags_json === 'string'
      ? JSON.parse(merged.tags_json)
      : merged.tags_json;
  } catch {
    throw new HttpError(400, 'Tags must be a JSON array of text values.');
  }
  if (!Array.isArray(tags) || tags.length > 20 || tags.some((tag) => typeof tag !== 'string' || tag.length > 80)) {
    throw new HttpError(400, 'Tags must be a JSON array of up to 20 short text values.');
  }

  if (imageUrl && !imageUrl.startsWith('/') && !/^https?:\/\//i.test(imageUrl)) {
    throw new HttpError(400, 'Image URL must be a relative path or an HTTP(S) URL.');
  }

  return {
    sku_code: skuCode,
    category,
    name,
    unit,
    unit_price_kes: price,
    description,
    image_url: imageUrl,
    badge,
    tags_json: JSON.stringify(tags),
    active
  };
}

function catalogResponseRow(row) {
  return Object.fromEntries(CATALOG_COLUMNS.map((column) => [column, row[column]]));
}

async function adminCatalog(request, env) {
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);
  try {
    const { results } = await env.DB.prepare(
      `SELECT ${CATALOG_COLUMNS.join(', ')}
       FROM catalog_skus
       ORDER BY category, name`
    ).all();
    return jsonResponse({ ok: true, catalog: results });
  } catch (error) {
    console.error('Unable to read admin catalog.', error);
    return jsonResponse({ ok: false, error: 'Unable to retrieve catalog.' }, 500);
  }
}

async function createCatalogItem(request, env) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  try {
    const data = normalizeCatalogInput(await parseJsonBody(request));
    const id = crypto.randomUUID();
    await env.DB.prepare(
      `INSERT INTO catalog_skus (
        id, sku_code, category, name, unit, unit_price_kes, description,
        image_url, active, badge, tags_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        data.sku_code,
        data.category,
        data.name,
        data.unit,
        data.unit_price_kes,
        data.description,
        data.image_url,
        data.active,
        data.badge,
        data.tags_json
      )
      .run();
    return jsonResponse({ ok: true, id }, 201);
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, error: error.message }, error.status);
    }
    console.error('Unable to create catalog item.', error);
    return jsonResponse({ ok: false, error: 'Unable to create catalog item.' }, 500);
  }
}

async function updateCatalogItem(request, env, id) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  try {
    const existing = await env.DB.prepare(
      `SELECT ${CATALOG_COLUMNS.join(', ')} FROM catalog_skus WHERE id = ?`
    )
      .bind(id)
      .first();
    if (!existing) return jsonResponse({ ok: false, error: 'Catalog item not found.' }, 404);

    const data = normalizeCatalogInput(await parseJsonBody(request), existing);
    const result = await env.DB.prepare(
      `UPDATE catalog_skus
       SET sku_code = ?, category = ?, name = ?, unit = ?, unit_price_kes = ?,
         description = ?, image_url = ?, active = ?, badge = ?, tags_json = ?
       WHERE id = ?`
    )
      .bind(
        data.sku_code,
        data.category,
        data.name,
        data.unit,
        data.unit_price_kes,
        data.description,
        data.image_url,
        data.active,
        data.badge,
        data.tags_json,
        id
      )
      .run();
    if (!result.meta || result.meta.changes === 0) {
      return jsonResponse({ ok: false, error: 'Catalog item was not changed.' }, 404);
    }
    return jsonResponse({ ok: true });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, error: error.message }, error.status);
    }
    console.error('Unable to update catalog item.', error);
    return jsonResponse({ ok: false, error: 'Unable to update catalog item.' }, 500);
  }
}

function sanitizeMediaFilename(filename) {
  const basename = String(filename || '').split(/[\\/]/).pop() || 'upload';
  return basename
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 120) || 'upload';
}

async function uploadMedia(request, env, prefix) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.MEDIA) return jsonResponse({ ok: false, error: 'Media storage is unavailable.' }, 503);

  const contentLength = Number(request.headers.get('content-length'));
  if (contentLength > MAX_MEDIA_BYTES + 64 * 1024) {
    return jsonResponse({ ok: false, error: 'Files must be 8 MB or smaller.' }, 413);
  }

  let form;
  try {
    form = await request.formData();
  } catch (error) {
    return jsonResponse({ ok: false, error: 'Request must contain valid multipart form data.' }, 400);
  }

  const file = form.get('file');
  if (!file || typeof file === 'string' || typeof file.stream !== 'function') {
    return jsonResponse({ ok: false, error: 'Choose a file to upload.' }, 400);
  }

  const contentType = String(file.type || '').toLowerCase();
  if (!ALLOWED_MEDIA_TYPES.has(contentType)) {
    return jsonResponse(
      { ok: false, error: 'Allowed file types are JPEG, PNG, WebP, and PDF.' },
      415
    );
  }
  if (file.size > MAX_MEDIA_BYTES) {
    return jsonResponse({ ok: false, error: 'Files must be 8 MB or smaller.' }, 413);
  }
  if (file.size === 0) {
    return jsonResponse({ ok: false, error: 'The selected file is empty.' }, 400);
  }

  const key = `${prefix}/${Date.now()}-${sanitizeMediaFilename(file.name)}`;
  try {
    await env.MEDIA.put(key, file.stream(), {
      httpMetadata: { contentType }
    });
    return jsonResponse({ ok: true, key, url: `/media/${key}` }, 201);
  } catch (error) {
    console.error('Unable to upload media to R2.', error);
    return jsonResponse({ ok: false, error: 'Unable to store the uploaded file.' }, 500);
  }
}

async function serveMedia(request, env) {
  if (request.method !== 'GET') return methodNotAllowed('GET');
  if (!env.MEDIA) return jsonResponse({ ok: false, error: 'Media storage is unavailable.' }, 503);

  const match = new URL(request.url).pathname.match(
    /^\/media\/(catalog|briefs)\/([0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119})$/
  );
  if (!match) return jsonResponse({ ok: false, error: 'Media object not found.' }, 404);

  const key = `${match[1]}/${match[2]}`;
  try {
    const object = await env.MEDIA.get(key);
    if (!object) return jsonResponse({ ok: false, error: 'Media object not found.' }, 404);

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('Content-Type', object.httpMetadata && object.httpMetadata.contentType
      ? object.httpMetadata.contentType
      : 'application/octet-stream');
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('ETag', object.httpEtag);
    return new Response(object.body, { headers });
  } catch (error) {
    console.error('Unable to read media from R2.', error);
    return jsonResponse({ ok: false, error: 'Unable to retrieve the media object.' }, 500);
  }
}

async function handleAdminApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === '/api/admin/upload') {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    return uploadMedia(request, env, 'catalog');
  }

  if (path === '/api/admin/leads' || path === '/api/admin/leads.csv') {
    if (request.method !== 'GET') return methodNotAllowed('GET');
    return adminLeads(request, env, path.endsWith('.csv'));
  }

  const leadMatch = path.match(/^\/api\/admin\/leads\/([^/]+)$/);
  if (leadMatch) {
    if (request.method !== 'PATCH') return methodNotAllowed('PATCH');
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(leadMatch[1])) {
      return jsonResponse({ ok: false, error: 'Invalid inquiry ID.' }, 400);
    }
    return updateAdminLead(request, env, leadMatch[1]);
  }

  if (path === '/api/admin/catalog') {
    if (request.method === 'GET') return adminCatalog(request, env);
    if (request.method === 'POST') return createCatalogItem(request, env);
    return methodNotAllowed('GET, POST');
  }

  const skuMatch = path.match(/^\/api\/admin\/catalog\/([^/]+)$/);
  if (skuMatch) {
    if (request.method !== 'PATCH') return methodNotAllowed('PATCH');
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(skuMatch[1])) {
      return jsonResponse({ ok: false, error: 'Invalid catalog item ID.' }, 400);
    }
    return updateCatalogItem(request, env, skuMatch[1]);
  }

  return jsonResponse({ ok: false, error: 'Admin endpoint not found.' }, 404);
}

const ADMIN_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Firstline Interiors | Admin</title>
  <style>
    :root{color-scheme:light;--navy:#132238;--slate:#64748b;--line:#dce3eb;--paper:#f4f7fa;--white:#fff;--gold:#c49b58;--red:#a43b3b;--green:#246849}
    *{box-sizing:border-box}
    body{margin:0;background:var(--paper);color:#182637;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
    header{background:var(--navy);color:var(--white);padding:18px max(22px,calc((100vw - 1200px)/2));display:flex;align-items:center;justify-content:space-between}
    header strong{font-size:1.04rem;letter-spacing:.04em}
    header span{font-size:.72rem;color:#cbd5e1;letter-spacing:.15em}
    main{max-width:1200px;margin:32px auto;padding:0 20px}
    h1{margin:0;font-size:clamp(1.7rem,3vw,2.4rem);color:var(--navy)}
    h2{margin:0;font-size:1.15rem;color:var(--navy)}
    .intro{color:var(--slate);margin:7px 0 24px}
    .tabs{display:flex;gap:8px;border-bottom:1px solid var(--line);margin-bottom:20px}
    .tab{border:0;background:transparent;padding:12px 18px;font:inherit;color:var(--slate);cursor:pointer;border-bottom:3px solid transparent}
    .tab.active{color:var(--navy);font-weight:700;border-color:var(--gold)}
    .panel{display:none}.panel.active{display:block}.panel[hidden]{display:none!important}
    .card{background:var(--white);border:1px solid var(--line);border-radius:12px;padding:20px;margin-bottom:16px;box-shadow:0 4px 16px #13223808}
    .toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
    .toolbar-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    button,.button{background:var(--navy);color:#fff;border:0;border-radius:7px;padding:10px 14px;font:600 .88rem system-ui;cursor:pointer;text-decoration:none}
    button.secondary,.button.secondary{background:#e8edf3;color:var(--navy)}
    button:hover,.button:hover{filter:brightness(1.08)}
    button:disabled{opacity:.55;cursor:wait}
    input,select,textarea{width:100%;border:1px solid #cbd5e1;border-radius:6px;padding:9px 10px;font:inherit;background:#fff;color:#182637}
    label{display:block;font-size:.78rem;font-weight:700;color:#475569;margin-bottom:5px}
    textarea{min-height:74px;resize:vertical}
    .filter{width:auto;min-width:145px}
    .table-wrap{overflow:auto}
    table{width:100%;border-collapse:collapse;min-width:850px}
    th,td{text-align:left;padding:11px 9px;border-bottom:1px solid #e8edf2;vertical-align:top}
    th{font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--slate)}
    td small{display:block;color:var(--slate);margin-top:3px}
    .status-pill{display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:.72rem;font-weight:750;background:#edf3f8;color:var(--navy)}
    .status-pill.quoted{background:#fff5df;color:#785b20}
    .status-pill.won{background:#edf8f1;color:var(--green)}
    .brief-dialog{width:min(900px,calc(100% - 24px));max-width:900px;max-height:calc(100dvh - 32px);padding:0;border:1px solid var(--line);border-radius:14px;color:#182637;box-shadow:0 24px 80px #13223840}
    .brief-dialog::backdrop{background:#101c2db8;backdrop-filter:blur(3px)}
    .brief-view{background:#fff}
    .brief-view-header{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;padding:22px 26px;background:var(--navy);color:#fff}
    .brief-view-header h2{color:#fff;font-size:1.35rem}
    .brief-view-header p{margin:4px 0 0;color:#dbe3ec;font-size:.84rem}
    .brief-view-content{max-height:calc(100dvh - 150px);overflow:auto;padding:22px 26px}
    .brief-section{margin:0 0 22px}
    .brief-section h3{margin:0 0 10px;color:var(--navy);font-size:1rem}
    .brief-detail-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .brief-detail{padding:11px 13px;border:1px solid #e8edf2;border-radius:8px;background:#fbfcfd;min-width:0}
    .brief-detail strong{display:block;margin-bottom:3px;color:var(--slate);font-size:.7rem;letter-spacing:.06em;text-transform:uppercase}
    .brief-detail span,.brief-detail a{overflow-wrap:anywhere}
    .brief-summary,.brief-notes{padding:14px 16px;border-radius:8px;background:#f4f7fa;white-space:pre-wrap;overflow-wrap:anywhere}
    .brief-items{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
    .brief-items li{padding:7px 11px;border:1px solid #e2e8ef;border-radius:999px;background:#fbfcfd;font-size:.84rem}
    .attachment-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;padding:14px;border:1px solid var(--line);border-radius:9px;background:#fbfcfd}
    .attachment-card img{display:block;max-width:100%;max-height:280px;border-radius:6px;object-fit:contain;grid-column:1/-1}
    .attachment-actions{display:flex;gap:8px;flex-wrap:wrap}
    .brief-edit-form{display:grid;grid-template-columns:160px minmax(0,1fr) auto;gap:10px;align-items:end}
    .brief-edit-form textarea{min-height:84px}
    .brief-edit-form .message{grid-column:1/-1}
    .upload-status{display:inline-block;width:fit-content;padding:4px 9px;border-radius:999px;background:#edf3f8;font-size:.76rem;color:var(--slate)}
    .upload-status.error{background:#fff0f0;color:var(--red)}
    .sku-list{display:grid;gap:10px}
    details.sku{border:1px solid var(--line);border-radius:8px;background:#fff}
    details.sku summary{cursor:pointer;padding:13px 15px;font-weight:650;color:var(--navy)}
    .sku-body{padding:0 15px 16px;border-top:1px solid #edf1f5}
    .form-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}
    .wide{grid-column:span 2}.full{grid-column:1/-1}
    .check-row{display:flex;align-items:center;gap:8px;padding-top:24px}
    .check-row input{width:auto}
    .upload-drop{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) 112px;gap:8px;align-items:center;padding:12px;border:1px dashed #94a3b8;border-radius:8px;background:#f8fafc}
    .upload-drop.dragging{border-color:var(--gold);background:#fffaf0}
    .upload-drop label,.upload-status{grid-column:1/-1}
    .upload-drop label{margin:0}
    .upload-preview{grid-column:2;grid-row:2/4;width:112px;height:76px;object-fit:cover;border:1px solid var(--line);border-radius:6px;background:#fff}
    .upload-preview[hidden]{display:none}
    .upload-status{font-size:.76rem;color:var(--slate)}
    .upload-status.error{color:var(--red)}
    .check-row label{margin:0}
    .note{font-size:.8rem;color:var(--slate)}
    .message{padding:10px 12px;border-radius:7px;margin:12px 0;background:#edf3f8;color:var(--navy)}
    .message.error{background:#fff0f0;color:var(--red)}
    .message.success{background:#edf8f1;color:var(--green)}
    .empty{text-align:center;color:var(--slate);padding:24px}
    @media(max-width:760px){main{margin:22px auto;padding:0 13px}.form-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.card{padding:15px}.brief-view-header,.brief-view-content{padding:18px}.brief-edit-form{grid-template-columns:1fr}.brief-edit-form label,.brief-edit-form .message{grid-column:auto}.attachment-card{grid-template-columns:1fr}}
    @media(max-width:440px){header{padding:16px}.form-grid{grid-template-columns:1fr}.wide,.full{grid-column:auto}.tabs .tab{padding:10px 11px;font-size:.85rem}.brief-detail-grid{grid-template-columns:1fr}.brief-view-header{align-items:flex-start}}
  </style>
</head>
<body>
  <header><strong>FIRSTLINE INTERIORS</strong><span>OPERATIONS · PHASE 2D</span></header>
  <main>
    <h1>Admin dashboard</h1>
    <p class="intro">Manage BOQ inquiries and the interior product catalogue. Catalogue rates are editable indicative KES values.</p>
    <nav class="tabs" id="admin-tabs" aria-label="Admin sections" role="tablist">
      <button class="tab active" type="button" data-tab="leads" id="tab-leads" role="tab" aria-controls="panel-leads" aria-selected="true">Leads CRM</button>
      <button class="tab" type="button" data-tab="catalog" id="tab-catalog" role="tab" aria-controls="panel-catalog" aria-selected="false">Interior BOQ Catalog</button>
    </nav>
    <section class="panel active" id="panel-leads" role="tabpanel" aria-labelledby="tab-leads">
      <div class="card">
        <div class="toolbar">
          <div class="toolbar-left"><h2>Inquiries</h2><select class="filter" id="lead-filter" aria-label="Filter leads"><option value="All">All statuses</option><option>New</option><option>Quoted</option><option>Won</option></select></div>
          <div class="toolbar-left"><a class="button secondary" id="export-leads" href="/api/admin/leads.csv?status=All">Export CSV</a><button type="button" class="secondary" id="refresh-leads">Refresh</button></div>
        </div>
        <div id="lead-message" class="message" hidden></div>
        <div class="table-wrap" id="lead-table"></div>
      </div>
    </section>
    <section class="panel" id="panel-catalog" role="tabpanel" aria-labelledby="tab-catalog" hidden>
      <div class="card">
        <h2>Add catalogue item</h2>
        <p class="note">Set 0 KES for unpriced items. Indicative benchmark rates are not final project quotations.</p>
        <form id="create-sku" class="form-grid">
          <div><label for="new-sku">SKU</label><input id="new-sku" name="sku_code" required maxlength="120"></div>
          <div><label for="new-category">Category</label><input id="new-category" name="category" required maxlength="120"></div>
          <div class="wide"><label for="new-name">Name</label><input id="new-name" name="name" required maxlength="240"></div>
          <div><label for="new-unit">Unit</label><input id="new-unit" name="unit" required value="item" maxlength="40"></div>
          <div><label for="new-price">Unit price (KES)</label><input id="new-price" name="unit_price_kes" type="number" min="0" step="1" value="0" required></div>
          <div class="full upload-drop" data-upload-drop>
            <label for="new-image-file">Upload Product Image (optional, max 8 MB)</label>
            <input id="new-image-file" data-image-file type="file" accept="image/jpeg,image/png,image/webp">
            <img class="upload-preview" data-upload-preview alt="Product image preview" hidden>
            <span class="upload-status" data-upload-status>Drop an image here or choose a JPEG, PNG, or WebP file.</span>
          </div>
          <div class="full"><label for="new-image">Or paste an image URL (optional)</label><input id="new-image" name="image_url" type="text" maxlength="2048"></div>
          <div><label for="new-badge">Badge</label><input id="new-badge" name="badge" maxlength="120"></div>
          <div class="full"><label for="new-description">Description</label><textarea id="new-description" name="description" maxlength="3000"></textarea></div>
          <div class="wide"><label for="new-tags">Tags (comma separated)</label><input id="new-tags" name="tags" maxlength="500"></div>
          <div class="check-row"><input id="new-active" name="active" type="checkbox" checked><label for="new-active">Active</label></div>
          <div class="full"><button type="submit">Create catalogue item</button></div>
        </form>
        <div id="create-message" class="message" hidden></div>
      </div>
      <div class="card">
        <div class="toolbar"><h2>Manage catalogue</h2><button type="button" class="secondary" id="refresh-catalog">Refresh</button></div>
        <div id="catalog-message" class="message" hidden></div>
        <div id="catalog-list" class="sku-list"></div>
      </div>
    </section>
  </main>
  <dialog id="brief-dialog" class="brief-dialog" aria-labelledby="brief-title">
    <div id="brief-dialog-content"></div>
  </dialog>
  <script>
    (function () {
      const statuses = ['New', 'Quoted', 'Won'];
      const imageUploadTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
      const imageUploadStates = new WeakMap();
      const inquiriesById = new Map();
      const adminTabs = document.getElementById('admin-tabs');
      const dialog = document.getElementById('brief-dialog');
      let previousFocus = null;
      function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
          return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
        });
      }
      function showMessage(element, text, type) {
        element.textContent = text;
        element.className = 'message' + (type ? ' ' + type : '');
        element.hidden = false;
      }
      async function api(path, options) {
        const requestOptions = Object.assign({ credentials: 'same-origin' }, options || {});
        const response = await fetch(path, requestOptions);
        const result = (response.headers.get('content-type') || '').includes('application/json')
          ? await response.json()
          : {};
        if (!response.ok || result.ok === false) throw new Error(result.error || 'Request failed.');
        return result;
      }
      function leadStatusOptions(value) {
        return statuses.map(function (status) {
          return '<option' + (status === value ? ' selected' : '') + '>' + status + '</option>';
        }).join('');
      }
      function parseBriefItems(value) {
        if (Array.isArray(value)) return value.map(function (item) { return String(item).trim(); }).filter(Boolean);
        if (typeof value !== 'string' || !value.trim()) return [];
        const text = value.trim();
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) return parsed.map(function (item) { return String(item).trim(); }).filter(Boolean);
        } catch (error) {
          // Existing inquiries store selected items as a pipe-delimited string.
        }
        return text.split(/\\s+\\|\\s+|\\r?\\n/).map(function (item) { return item.trim(); }).filter(Boolean);
      }
      function formattedDate(value) {
        if (!value) return 'Date unavailable';
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
      }
      function statusPill(status) {
        const safeStatus = statuses.indexOf(status) >= 0 ? status : 'New';
        return '<span class="status-pill ' + safeStatus.toLowerCase() + '">' + safeStatus + '</span>';
      }
      function briefAttachment(lead) {
        const url = /^\\/media\\/briefs\\/[0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(lead.attachment_url || '')
          ? lead.attachment_url
          : '';
        if (!url) return '<div class="note">No project attachment was provided.</div>';

        const name = String(lead.attachment_name || 'Project attachment');
        const extension = (name.match(/\\.([A-Za-z0-9]+)$/) || [])[1];
        const isImage = /^(jpg|jpeg|png|webp)$/i.test(extension || '');
        const safeUrl = escapeHtml(url);
        const safeName = escapeHtml(name);
        return '<div class="attachment-card">' +
          '<div><strong>' + safeName + '</strong><div class="note">' + (isImage ? 'Image attachment' : 'PDF or document attachment') + '</div></div>' +
          '<div class="attachment-actions"><a class="button secondary" href="' + safeUrl + '" target="_blank" rel="noopener noreferrer">Open Full File</a>' +
          '<a class="button" href="' + safeUrl + '" download="' + safeName + '">Download</a></div>' +
          (isImage ? '<a href="' + safeUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Open image attachment"><img src="' + safeUrl + '" alt="' + safeName + '" loading="lazy"></a>' : '') +
          '</div>';
      }
      function renderBrief(lead) {
        const selectedItems = parseBriefItems(lead.selected_brief_items);
        const itemsHtml = selectedItems.length
          ? selectedItems.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('')
          : '<li>No items selected.</li>';
        const phone = String(lead.phone || '');
        const telephone = phone.replace(/[^\\d+*#,;]/g, '');
        const email = String(lead.email || '');
        const safeStatus = statuses.indexOf(lead.status) >= 0 ? lead.status : 'New';
        const details = [
          '<div class="brief-detail"><strong>Client Name</strong><span>' + escapeHtml(lead.name || '') + '</span></div>',
          '<div class="brief-detail"><strong>Phone</strong>' + (telephone ? '<a href="tel:' + escapeHtml(telephone) + '">' + escapeHtml(phone) + '</a>' : '<span>Not provided</span>') + '</div>',
          '<div class="brief-detail"><strong>Email</strong>' + (email ? '<a href="mailto:' + encodeURIComponent(email) + '">' + escapeHtml(email) + '</a>' : '<span>Not provided</span>') + '</div>',
          '<div class="brief-detail"><strong>Project Location</strong><span>' + escapeHtml(lead.location || '') + '</span></div>',
          '<div class="brief-detail"><strong>Scope</strong><span>' + escapeHtml(lead.scope || 'Not specified') + '</span></div>'
        ].join('');

        document.getElementById('brief-dialog-content').innerHTML =
          '<article class="brief-view">' +
          '<header class="brief-view-header"><div><h2 id="brief-title">Project Brief · ' + escapeHtml(lead.ref) + '</h2>' +
          '<p>Submitted ' + escapeHtml(formattedDate(lead.submitted_at)) + '</p></div>' +
          '<div>' + statusPill(safeStatus) + ' <button class="secondary" type="button" data-close-brief aria-label="Close project brief">Close</button></div></header>' +
          '<div class="brief-view-content">' +
          '<section class="brief-section"><h3>Client &amp; Site Details</h3><div class="brief-detail-grid">' + details + '</div></section>' +
          '<section class="brief-section"><h3>BOQ / Estimator Summary</h3><div class="brief-summary">' +
          escapeHtml(lead.estimator_summary || 'No estimator summary provided.') + '</div></section>' +
          '<section class="brief-section"><h3>Selected Brief Items</h3><ul class="brief-items">' + itemsHtml + '</ul></section>' +
          '<section class="brief-section"><h3>Project Notes</h3><div class="brief-notes">' +
          escapeHtml(lead.notes || 'No additional notes.') + '</div></section>' +
          '<section class="brief-section"><h3>Attachment</h3>' + briefAttachment(lead) + '</section>' +
          '<section class="brief-section"><h3>Manage Inquiry</h3>' +
          '<form class="brief-edit-form" data-id="' + escapeHtml(lead.id) + '">' +
          '<div><label for="brief-status">Status</label><select id="brief-status" name="status">' + leadStatusOptions(safeStatus) + '</select></div>' +
          '<div><label for="brief-admin-notes">Admin Notes</label><textarea id="brief-admin-notes" name="admin_notes" maxlength="5000" placeholder="Internal notes">' +
          escapeHtml(lead.admin_notes || '') + '</textarea></div>' +
          '<button type="submit">Save Changes</button>' +
          '<div id="brief-save-message" class="message" hidden></div>' +
          '</form></section></div></article>';
      }
      async function loadLeads() {
        const filter = document.getElementById('lead-filter').value;
        document.getElementById('export-leads').href = '/api/admin/leads.csv?status=' + encodeURIComponent(filter);
        const host = document.getElementById('lead-table');
        host.innerHTML = '<div class="empty">Loading inquiries…</div>';
        try {
          const result = await api('/api/admin/leads?status=' + encodeURIComponent(filter));
          inquiriesById.clear();
          result.inquiries.forEach(function (lead) { inquiriesById.set(String(lead.id), lead); });
          if (!result.inquiries.length) {
            host.innerHTML = '<div class="empty">No inquiries match this filter.</div>';
            return;
          }
          host.innerHTML = '<table><thead><tr><th>Inquiry</th><th>Client</th><th>Project</th><th>Brief</th></tr></thead><tbody>' +
            result.inquiries.map(function (lead) {
              const itemCount = parseBriefItems(lead.selected_brief_items).length;
              return '<tr><td><strong>' + escapeHtml(lead.ref) + '</strong><small>' + escapeHtml(formattedDate(lead.submitted_at)) + '</small>' +
                '<small>' + statusPill(lead.status) + '</small></td>' +
                '<td>' + escapeHtml(lead.name) + '<small>' + escapeHtml(lead.email) + '</small><small>' + escapeHtml(lead.phone) + '</small></td>' +
                '<td>' + escapeHtml(lead.location) + '<small>' + escapeHtml(lead.scope || 'Scope not specified') + '</small>' +
                '<small>' + itemCount + ' selected item' + (itemCount === 1 ? '' : 's') + '</small></td>' +
                '<td><button type="button" data-open-brief="' + escapeHtml(lead.id) + '">View Project Brief</button></td></tr>';
            }).join('') + '</tbody></table>';
        } catch (error) {
          showMessage(document.getElementById('lead-message'), error.message, 'error');
          host.innerHTML = '';
        }
      }
      function formPayload(form) {
        const data = Object.fromEntries(new FormData(form).entries());
        data.unit_price_kes = Number(data.unit_price_kes);
        data.active = form.elements.active.checked ? 1 : 0;
        data.tags_json = JSON.stringify((data.tags || '').split(',').map(function (tag) {
          return tag.trim();
        }).filter(Boolean));
        delete data.tags;
        return data;
      }
      function setUploadStatus(form, text, isError) {
        const status = form.querySelector('[data-upload-status]');
        if (!status) return;
        status.textContent = text;
        status.classList.toggle('error', Boolean(isError));
      }
      function uploadImage(form, file) {
        const state = { promise: null, error: null };
        imageUploadStates.set(form, state);
        const imageField = form.querySelector('[name="image_url"]');
        const fileInput = form.querySelector('[data-image-file]');
        const preview = form.querySelector('[data-upload-preview]');

        if (!imageUploadTypes.has(String(file.type || '').toLowerCase())) {
          state.error = new Error('Choose a JPEG, PNG, or WebP image.');
          setUploadStatus(form, state.error.message, true);
          return Promise.reject(state.error);
        }
        if (file.size > 8 * 1024 * 1024) {
          state.error = new Error('Product images must be 8 MB or smaller.');
          setUploadStatus(form, state.error.message, true);
          return Promise.reject(state.error);
        }
        if (file.size === 0) {
          state.error = new Error('The selected image is empty.');
          setUploadStatus(form, state.error.message, true);
          return Promise.reject(state.error);
        }

        const previousUrl = imageField.value;
        const localPreviewUrl = URL.createObjectURL(file);
        if (preview) {
          preview.src = localPreviewUrl;
          preview.hidden = false;
        }
        if (fileInput) fileInput.disabled = true;
        setUploadStatus(form, 'Uploading image…', false);

        const task = (async function () {
          try {
            const body = new FormData();
            body.append('file', file, file.name);
            const result = await api('/api/admin/upload', {
              method: 'POST',
              body: body
            });
            if (typeof result.url !== 'string') throw new Error('Upload did not return an image URL.');
            imageField.value = result.url;
            if (preview) preview.src = result.url;
            setUploadStatus(form, 'Image uploaded and attached.', false);
          } finally {
            if (fileInput) fileInput.disabled = false;
          }
        })();
        state.promise = task;
        task.then(function () {
          state.promise = null;
          URL.revokeObjectURL(localPreviewUrl);
        }, function (error) {
          state.promise = null;
          state.error = error;
          URL.revokeObjectURL(localPreviewUrl);
          if (preview) {
            preview.hidden = !previousUrl;
            if (previousUrl) preview.src = previousUrl;
            else preview.removeAttribute('src');
          }
          setUploadStatus(form, error.message, true);
        });
        return task;
      }
      async function waitForImageUpload(form) {
        const state = imageUploadStates.get(form);
        if (!state) return;
        if (state.promise) await state.promise;
        if (state.error) throw state.error;
      }
      function resetImageUpload(form) {
        imageUploadStates.delete(form);
        const preview = form.querySelector('[data-upload-preview]');
        if (preview) {
          preview.hidden = true;
          preview.removeAttribute('src');
        }
        setUploadStatus(form, 'Drop an image here or choose a JPEG, PNG, or WebP file.', false);
      }
      function bindImageUpload(form) {
        const zone = form.querySelector('[data-upload-drop]');
        const fileInput = form.querySelector('[data-image-file]');
        const imageField = form.querySelector('[name="image_url"]');
        const preview = form.querySelector('[data-upload-preview]');
        if (!zone || !fileInput || !imageField) return;

        fileInput.addEventListener('change', function () {
          const file = fileInput.files && fileInput.files[0];
          fileInput.value = '';
          if (file) uploadImage(form, file).catch(function () {});
        });
        zone.addEventListener('dragover', function (event) {
          event.preventDefault();
          zone.classList.add('dragging');
        });
        zone.addEventListener('dragleave', function (event) {
          if (!zone.contains(event.relatedTarget)) zone.classList.remove('dragging');
        });
        zone.addEventListener('drop', function (event) {
          event.preventDefault();
          zone.classList.remove('dragging');
          const file = event.dataTransfer && event.dataTransfer.files[0];
          if (file) uploadImage(form, file).catch(function () {});
        });
        imageField.addEventListener('input', function () {
          const state = imageUploadStates.get(form);
          if (state && !state.promise) state.error = null;
          if (preview && imageField.value.trim()) {
            preview.src = imageField.value.trim();
            preview.hidden = false;
          } else if (preview) {
            preview.hidden = true;
            preview.removeAttribute('src');
          }
          setUploadStatus(form, imageField.value.trim() ? 'Image URL set.' : 'Drop an image here or choose a JPEG, PNG, or WebP file.', false);
        });
      }
      function tagsToInput(json) {
        try {
          const tags = JSON.parse(json || '[]');
          return Array.isArray(tags) ? tags.join(', ') : '';
        } catch {
          return '';
        }
      }
      function catalogForm(item) {
        const tags = tagsToInput(item.tags_json);
        return '<details class="sku"><summary>' + escapeHtml(item.sku_code) + ' · ' + escapeHtml(item.name) +
          ' — ' + (Number(item.unit_price_kes) ? 'KES ' + Number(item.unit_price_kes).toLocaleString('en-KE') + ' / ' + escapeHtml(item.unit) : 'Unpriced') +
          (item.active ? '' : ' · Inactive') + '</summary><div class="sku-body"><form class="sku-form" data-id="' + escapeHtml(item.id) + '">' +
          '<div class="form-grid">' +
          '<div><label>SKU</label><input name="sku_code" required maxlength="120" value="' + escapeHtml(item.sku_code) + '"></div>' +
          '<div><label>Category</label><input name="category" required maxlength="120" value="' + escapeHtml(item.category) + '"></div>' +
          '<div class="wide"><label>Name</label><input name="name" required maxlength="240" value="' + escapeHtml(item.name) + '"></div>' +
          '<div><label>Unit</label><input name="unit" required maxlength="40" value="' + escapeHtml(item.unit) + '"></div>' +
          '<div><label>Unit price (KES)</label><input name="unit_price_kes" type="number" min="0" step="1" required value="' + Number(item.unit_price_kes || 0) + '"></div>' +
          '<div class="full upload-drop" data-upload-drop>' +
          '<label>Upload Product Image (optional, max 8 MB)</label>' +
          '<input data-image-file type="file" accept="image/jpeg,image/png,image/webp">' +
          '<img class="upload-preview" data-upload-preview alt="Product image preview" src="' + escapeHtml(item.image_url || '') + '"' + (item.image_url ? '' : ' hidden') + '>' +
          '<span class="upload-status" data-upload-status>Drop an image here or choose a JPEG, PNG, or WebP file.</span>' +
          '</div>' +
          '<div class="full"><label>Or paste an image URL (optional)</label><input name="image_url" maxlength="2048" value="' + escapeHtml(item.image_url) + '"></div>' +
          '<div><label>Badge</label><input name="badge" maxlength="120" value="' + escapeHtml(item.badge) + '"></div>' +
          '<div class="wide"><label>Tags (comma separated)</label><input name="tags" maxlength="500" value="' + escapeHtml(tags) + '"></div>' +
          '<div class="full"><label>Description</label><textarea name="description" maxlength="3000">' + escapeHtml(item.description) + '</textarea></div>' +
          '<div class="check-row"><input name="active" type="checkbox"' + (item.active ? ' checked' : '') + '><label>Active</label></div>' +
          '<div class="full"><button type="submit">Save item</button></div>' +
          '</div></form></div></details>';
      }
      async function loadCatalog() {
        const host = document.getElementById('catalog-list');
        host.innerHTML = '<div class="empty">Loading catalog…</div>';
        try {
          const result = await api('/api/admin/catalog');
          host.innerHTML = result.catalog.length
            ? result.catalog.map(catalogForm).join('')
            : '<div class="empty">No catalog items found.</div>';
          host.querySelectorAll('.sku-form').forEach(bindImageUpload);
        } catch (error) {
          showMessage(document.getElementById('catalog-message'), error.message, 'error');
          host.innerHTML = '';
        }
      }
      adminTabs.addEventListener('click', function (event) {
        const button = event.target.closest && event.target.closest('button[data-tab]');
        if (!button || !adminTabs.contains(button)) return;
        const selectedPanel = document.getElementById('panel-' + button.dataset.tab);
        if (!selectedPanel) {
          console.error('Unable to activate admin tab; its panel was not found.', button.dataset.tab);
          return;
        }

        adminTabs.querySelectorAll('button[data-tab]').forEach(function (tab) {
          const isActive = tab === button;
          tab.classList.toggle('active', isActive);
          tab.setAttribute('aria-selected', String(isActive));
        });
        document.querySelectorAll('.panel').forEach(function (panel) {
          const isActive = panel === selectedPanel;
          panel.classList.toggle('active', isActive);
          panel.hidden = !isActive;
        });
      });
      document.getElementById('lead-filter').addEventListener('change', loadLeads);
      document.getElementById('refresh-leads').addEventListener('click', loadLeads);
      document.getElementById('refresh-catalog').addEventListener('click', loadCatalog);
      bindImageUpload(document.getElementById('create-sku'));
      document.getElementById('lead-table').addEventListener('click', function (event) {
        const trigger = event.target.closest('[data-open-brief]');
        if (!trigger) return;
        const lead = inquiriesById.get(trigger.dataset.openBrief);
        if (!lead) return;
        previousFocus = trigger;
        renderBrief(lead);
        dialog.showModal();
        dialog.querySelector('[data-close-brief]').focus();
      });
      dialog.addEventListener('click', function (event) {
        const closeButton = event.target.closest && event.target.closest('[data-close-brief]');
        if (event.target === dialog || closeButton) dialog.close();
      });
      dialog.addEventListener('close', function () {
        if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
        else document.getElementById('refresh-leads').focus();
        previousFocus = null;
      });
      dialog.addEventListener('submit', async function (event) {
        const form = event.target.closest('.brief-edit-form');
        if (!form) return;
        event.preventDefault();
        const button = form.querySelector('button');
        button.disabled = true;
        try {
          await api('/api/admin/leads/' + encodeURIComponent(form.dataset.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: form.elements.status.value, admin_notes: form.elements.admin_notes.value })
          });
          showMessage(document.getElementById('lead-message'), 'Inquiry updated.', 'success');
          dialog.close();
          await loadLeads();
        } catch (error) {
          showMessage(document.getElementById('brief-save-message'), error.message, 'error');
          button.disabled = false;
        }
      });
      document.getElementById('create-sku').addEventListener('submit', async function (event) {
        event.preventDefault();
        const form = event.currentTarget;
        const message = document.getElementById('create-message');
        try {
          await waitForImageUpload(form);
          await api('/api/admin/catalog', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formPayload(form))
          });
          form.reset();
          resetImageUpload(form);
          form.elements.unit.value = 'item';
          form.elements.active.checked = true;
          form.elements.unit_price_kes.value = '0';
          showMessage(message, 'Catalog item created.', 'success');
          await loadCatalog();
        } catch (error) {
          showMessage(message, error.message, 'error');
        }
      });
      document.getElementById('catalog-list').addEventListener('submit', async function (event) {
        const form = event.target.closest('.sku-form');
        if (!form) return;
        event.preventDefault();
        const button = form.querySelector('button');
        button.disabled = true;
        try {
          await waitForImageUpload(form);
          await api('/api/admin/catalog/' + encodeURIComponent(form.dataset.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formPayload(form))
          });
          showMessage(document.getElementById('catalog-message'), 'Catalog item saved.', 'success');
          await loadCatalog();
        } catch (error) {
          showMessage(document.getElementById('catalog-message'), error.message, 'error');
          button.disabled = false;
        }
      });
      loadLeads();
      loadCatalog();
    })();
  </script>
</body>
</html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/inquiry') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      return submitInquiry(request, env, ctx);
    }

    if (url.pathname === '/api/upload-brief') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      return uploadMedia(request, env, 'briefs');
    }

    if (url.pathname.startsWith('/media/')) {
      return serveMedia(request, env);
    }

    if (url.pathname === '/api/catalog') {
      return handlePublicCatalog(request, env);
    }

    if (url.pathname === '/api/leads') {
      if (request.method !== 'GET') return methodNotAllowed('GET');
      const authError = requireAdmin(request, env);
      return authError || handleKvLeads(request, env);
    }

    if (url.pathname === '/admin' || url.pathname.startsWith('/api/admin')) {
      const authError = requireAdmin(request, env);
      if (authError) return authError;
      if (url.pathname === '/admin') {
        if (request.method !== 'GET') return methodNotAllowed('GET');
        return adminHtmlResponse();
      }
      return handleAdminApi(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};
