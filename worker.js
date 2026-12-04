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

async function deleteCatalogItem(request, env, id) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  try {
    const result = await env.DB.prepare('DELETE FROM catalog_skus WHERE id = ?')
      .bind(id)
      .run();
    if (!result.meta || result.meta.changes === 0) {
      return jsonResponse({ ok: false, error: 'Catalog item not found.' }, 404);
    }
    return jsonResponse({ ok: true });
  } catch (error) {
    console.error('Unable to delete catalog item.', error);
    return jsonResponse({ ok: false, error: 'Unable to delete catalog item.' }, 500);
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
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(skuMatch[1])) {
      return jsonResponse({ ok: false, error: 'Invalid catalog item ID.' }, 400);
    }
    if (request.method === 'PATCH') return updateCatalogItem(request, env, skuMatch[1]);
    if (request.method === 'DELETE') return deleteCatalogItem(request, env, skuMatch[1]);
    return methodNotAllowed('PATCH, DELETE');
  }

  return jsonResponse({ ok: false, error: 'Admin endpoint not found.' }, 404);
}

const ADMIN_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="data:,">
  <title>Firstline Interiors · Studio Console</title>
  <style>
    :root {
      color-scheme: light;
      --background: #fafafa;
      --card: #ffffff;
      --border: #e4e4e7;
      --border-strong: #d4d4d8;
      --foreground: #09090b;
      --muted: #f4f4f5;
      --muted-foreground: #71717a;
      --primary: #18181b;
      --primary-foreground: #fafafa;
      --primary-hover: #27272a;
      --accent: #f4f4f5;
      --accent-gold: #b48a46;
      --accent-gold-bg: #fef9ee;
      --accent-gold-border: #f3e1ba;
      --destructive: #dc2626;
      --destructive-bg: #fef2f2;
      --destructive-border: #fecaca;
      --success: #16a34a;
      --success-bg: #f0fdf4;
      --success-border: #bbf7d0;
      --info: #2563eb;
      --info-bg: #eff6ff;
      --info-border: #bfdbfe;
      --warning: #d97706;
      --warning-bg: #fffbeb;
      --warning-border: #fde68a;
      --radius: 0.5rem;
      --shadow-xs: 0 1px 2px 0 rgba(9, 9, 11, 0.04);
      --shadow-sm: 0 1px 3px 0 rgba(9, 9, 11, 0.07), 0 1px 2px -1px rgba(9, 9, 11, 0.05);
      --shadow-md: 0 10px 30px -5px rgba(9, 9, 11, 0.14), 0 4px 10px -4px rgba(9, 9, 11, 0.06);
      --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    *, *::before, *::after { box-sizing: border-box; }

    body {
      margin: 0;
      background: var(--background);
      color: var(--foreground);
      font-family: var(--font-sans);
      font-size: 14px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    .tabular { font-variant-numeric: tabular-nums; }
    .mono { font-family: var(--font-mono); }

    /* Top Navigation Bar */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1320px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: var(--radius);
      background: var(--primary);
      color: var(--primary-foreground);
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.06em;
      box-shadow: var(--shadow-xs);
    }
    .brand-title {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .brand-title h1 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: var(--foreground);
    }
    .brand-sub {
      font-size: 12px;
      color: var(--muted-foreground);
      display: block;
    }
    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* Main Container */
    .container {
      max-width: 1320px;
      margin: 0 auto;
      padding: 24px;
    }

    /* Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.4;
      border: 1px solid var(--border);
      background: var(--muted);
      color: var(--foreground);
      white-space: nowrap;
    }
    .badge-mono {
      font-family: var(--font-mono);
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 500;
      background: var(--muted);
      color: var(--foreground);
    }
    .badge-env {
      background: var(--accent-gold-bg);
      color: #8c6528;
      border-color: var(--accent-gold-border);
      font-family: var(--font-mono);
    }
    .badge-new {
      background: var(--info-bg);
      color: #1d4ed8;
      border-color: var(--info-border);
    }
    .badge-quoted {
      background: var(--warning-bg);
      color: #b45309;
      border-color: var(--warning-border);
    }
    .badge-won, .badge-active {
      background: var(--success-bg);
      color: #15803d;
      border-color: var(--success-border);
    }
    .badge-inactive {
      background: var(--muted);
      color: var(--muted-foreground);
      border-color: var(--border);
    }
    .badge-unpriced {
      background: var(--warning-bg);
      color: #b45309;
      border-color: var(--warning-border);
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 36px;
      padding: 0 14px;
      border-radius: var(--radius);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid transparent;
      text-decoration: none;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
      white-space: nowrap;
    }
    .btn:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }
    .btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .btn-sm {
      height: 30px;
      padding: 0 10px;
      font-size: 12px;
    }
    .btn-primary {
      background: var(--primary);
      color: var(--primary-foreground);
      box-shadow: var(--shadow-xs);
    }
    .btn-primary:hover:not(:disabled) {
      background: var(--primary-hover);
    }
    .btn-outline {
      background: var(--card);
      color: var(--foreground);
      border-color: var(--border);
      box-shadow: var(--shadow-xs);
    }
    .btn-outline:hover:not(:disabled) {
      background: var(--muted);
      border-color: var(--border-strong);
    }
    .btn-ghost {
      background: transparent;
      color: var(--muted-foreground);
    }
    .btn-ghost:hover:not(:disabled) {
      background: var(--muted);
      color: var(--foreground);
    }
    .btn-destructive {
      background: var(--card);
      color: var(--destructive);
      border-color: var(--destructive-border);
    }
    .btn-destructive:hover:not(:disabled) {
      background: var(--destructive-bg);
    }

    /* KPI Grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .kpi-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px 20px;
      box-shadow: var(--shadow-xs);
    }
    .kpi-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .kpi-label {
      font-size: 12.5px;
      font-weight: 500;
      color: var(--muted-foreground);
    }
    .kpi-dot {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      background: var(--border-strong);
    }
    .kpi-dot.blue { background: var(--info); }
    .kpi-dot.green { background: var(--success); }
    .kpi-dot.gold { background: var(--accent-gold); }
    .kpi-value {
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.025em;
      line-height: 1.15;
      color: var(--foreground);
      font-variant-numeric: tabular-nums;
    }
    .kpi-hint {
      margin-top: 4px;
      font-size: 12px;
      color: var(--muted-foreground);
    }

    /* Tabs */
    .tabs-bar {
      display: inline-flex;
      align-items: center;
      padding: 4px;
      background: var(--muted);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      margin-bottom: 20px;
      gap: 4px;
    }
    .tab-trigger {
      border: 0;
      background: transparent;
      color: var(--muted-foreground);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      padding: 7px 14px;
      border-radius: calc(var(--radius) - 2px);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    }
    .tab-trigger:hover { color: var(--foreground); }
    .tab-trigger.active {
      background: var(--card);
      color: var(--foreground);
      font-weight: 600;
      box-shadow: var(--shadow-xs);
    }
    .tab-count {
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 1px 6px;
      border-radius: 9999px;
      background: var(--muted);
      color: var(--muted-foreground);
    }
    .tab-trigger.active .tab-count {
      background: var(--primary);
      color: var(--primary-foreground);
    }

    .panel { display: none; }
    .panel.active { display: block; }
    .panel[hidden] { display: none !important; }

    /* Cards */
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow-xs);
      margin-bottom: 20px;
      overflow: hidden;
    }
    .card-header {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .card-title {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .card-description {
      margin: 2px 0 0;
      font-size: 12.5px;
      color: var(--muted-foreground);
    }
    .card-body { padding: 20px; }

    /* Toolbars & Inputs */
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 14px 20px;
      border-bottom: 1px solid var(--border);
      background: #fcfcfd;
    }
    .toolbar-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .pill-group {
      display: inline-flex;
      align-items: center;
      background: var(--muted);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 2px;
      gap: 2px;
    }
    .pill-btn {
      border: 0;
      background: transparent;
      color: var(--muted-foreground);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      padding: 5px 11px;
      border-radius: calc(var(--radius) - 3px);
      cursor: pointer;
    }
    .pill-btn:hover { color: var(--foreground); }
    .pill-btn.active {
      background: var(--card);
      color: var(--foreground);
      font-weight: 600;
      box-shadow: var(--shadow-xs);
    }

    label.field-label {
      display: block;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--foreground);
      margin-bottom: 6px;
    }
    .input, .select, .textarea {
      width: 100%;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--card);
      color: var(--foreground);
      font-family: inherit;
      font-size: 13.5px;
      padding: 8px 11px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .input, .select { height: 36px; }
    .input-sm, .select-sm { height: 34px; font-size: 13px; }
    .input:focus, .select:focus, .textarea:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(24, 24, 27, 0.08);
    }
    .textarea {
      min-height: 84px;
      resize: vertical;
    }
    .search-input {
      width: 250px;
      max-width: 100%;
    }

    /* Tables */
    .table-wrap {
      width: 100%;
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    th {
      padding: 10px 16px;
      font-size: 12px;
      font-weight: 500;
      color: var(--muted-foreground);
      background: #fafafa;
      border-bottom: 1px solid var(--border);
      white-space: nowrap;
    }
    td {
      padding: 13px 16px;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
      font-size: 13.5px;
    }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover td { background: #fafafa; }
    .cell-main {
      font-weight: 500;
      color: var(--foreground);
    }
    .cell-sub {
      display: block;
      font-size: 12px;
      color: var(--muted-foreground);
      margin-top: 2px;
    }
    .empty-state {
      padding: 40px 20px;
      text-align: center;
      color: var(--muted-foreground);
      font-size: 13.5px;
    }

    /* Form Grid */
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .form-full { grid-column: 1 / -1; }

    /* Switch */
    .switch-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-top: 4px;
    }
    .switch-input {
      appearance: none;
      width: 38px;
      height: 22px;
      border-radius: 9999px;
      background: var(--border-strong);
      position: relative;
      cursor: pointer;
      transition: background-color 0.15s ease;
      flex-shrink: 0;
    }
    .switch-input::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #ffffff;
      box-shadow: var(--shadow-xs);
      transition: transform 0.15s ease;
    }
    .switch-input:checked { background: var(--primary); }
    .switch-input:checked::after { transform: translateX(16px); }

    /* Direct Image Uploader */
    .upload-zone {
      border: 1.5px dashed var(--border-strong);
      border-radius: var(--radius);
      background: #fcfcfd;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .upload-zone.dragging {
      border-color: var(--primary);
      background: var(--muted);
    }
    .upload-preview {
      width: 76px;
      height: 76px;
      object-fit: cover;
      border-radius: calc(var(--radius) - 2px);
      border: 1px solid var(--border);
      background: var(--card);
      flex-shrink: 0;
    }
    .upload-meta {
      flex: 1;
      min-width: 220px;
      display: grid;
      gap: 6px;
    }
    .upload-status {
      font-size: 12px;
      color: var(--muted-foreground);
    }
    .upload-status.error { color: var(--destructive); font-weight: 500; }
    .upload-status.ok { color: var(--success); font-weight: 500; }

    /* Catalog Thumbnail */
    .sku-thumb {
      width: 44px;
      height: 44px;
      border-radius: 6px;
      border: 1px solid var(--border);
      object-fit: cover;
      background: var(--muted);
      display: block;
    }
    .sku-thumb-empty {
      width: 44px;
      height: 44px;
      border-radius: 6px;
      border: 1px dashed var(--border-strong);
      background: var(--muted);
      color: var(--muted-foreground);
      display: grid;
      place-items: center;
      font-size: 10px;
      font-family: var(--font-mono);
    }

    /* Dialog / Modal */
    dialog.shadcn-dialog {
      width: min(820px, calc(100vw - 24px));
      max-height: calc(100vh - 32px);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0;
      background: var(--card);
      color: var(--foreground);
      box-shadow: var(--shadow-md);
      overflow: hidden;
    }
    dialog.shadcn-dialog::backdrop {
      background: rgba(9, 9, 11, 0.55);
      backdrop-filter: blur(2px);
    }
    .dialog-shell {
      display: flex;
      flex-direction: column;
      max-height: calc(100vh - 34px);
    }
    .dialog-header {
      padding: 18px 22px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    .dialog-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
    .dialog-subtitle {
      margin: 3px 0 0;
      font-size: 12.5px;
      color: var(--muted-foreground);
    }
    .dialog-body {
      padding: 20px 22px;
      overflow-y: auto;
      display: grid;
      gap: 18px;
    }
    .brief-section h3 {
      margin: 0 0 8px;
      font-size: 11.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted-foreground);
    }
    .brief-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 10px;
    }
    .brief-kv {
      background: #fafafa;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 10px 12px;
    }
    .brief-kv strong {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: var(--muted-foreground);
      margin-bottom: 2px;
    }
    .brief-kv a {
      color: var(--foreground);
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .brief-box {
      background: #fafafa;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 12px 14px;
      white-space: pre-wrap;
      font-size: 13.5px;
    }
    .brief-items {
      margin: 0;
      padding: 0;
      list-style: none;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }
    .brief-items li {
      padding: 9px 14px;
      border-bottom: 1px solid var(--border);
      font-size: 13.5px;
    }
    .brief-items li:last-child { border-bottom: 0; }
    .attachment-box {
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      background: #fafafa;
      display: grid;
      gap: 12px;
    }
    .attachment-box img {
      max-width: 100%;
      max-height: 280px;
      object-fit: contain;
      border-radius: var(--radius);
      border: 1px solid var(--border);
      background: var(--card);
    }

    /* Toasts */
    .toast-region {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 100;
      display: grid;
      gap: 8px;
      width: min(360px, calc(100vw - 32px));
      pointer-events: none;
    }
    .toast {
      pointer-events: auto;
      background: var(--card);
      color: var(--foreground);
      border: 1px solid var(--border);
      border-left: 3px solid var(--primary);
      border-radius: var(--radius);
      padding: 12px 14px;
      box-shadow: var(--shadow-md);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      font-size: 13px;
    }
    .toast.success { border-left-color: var(--success); }
    .toast.error { border-left-color: var(--destructive); }
    .toast-title { font-weight: 600; display: block; }
    .toast-msg { color: var(--muted-foreground); font-size: 12.5px; }
    .toast-close {
      border: 0;
      background: transparent;
      color: var(--muted-foreground);
      cursor: pointer;
      padding: 0 4px;
      font-size: 16px;
      line-height: 1;
    }

    @media (max-width: 960px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .container { padding: 16px; }
      .kpi-grid { grid-template-columns: 1fr; }
      .form-grid { grid-template-columns: 1fr; }
      .search-input { width: 100%; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">FL</div>
        <div>
          <div class="brand-title">
            <h1>Firstline Interiors · Studio Console</h1>
            <span class="badge badge-env">phase-2</span>
          </div>
          <span class="brand-sub">Leads CRM, Project Briefs &amp; Kenyan BOQ Catalog Management</span>
        </div>
      </div>
      <div class="topbar-actions">
        <a class="btn btn-outline btn-sm" href="/" target="_blank" rel="noopener noreferrer">View Live Preview</a>
        <button type="button" class="btn btn-outline btn-sm" id="refresh-all">Refresh Data</button>
      </div>
    </div>
  </header>

  <main class="container">
    <!-- 4 KPI Metric Cards -->
    <section class="kpi-grid" aria-label="Studio metrics">
      <div class="kpi-card">
        <div class="kpi-head"><span class="kpi-label">Total Inquiries</span><span class="kpi-dot"></span></div>
        <div class="kpi-value tabular" id="kpi-total-leads">—</div>
        <div class="kpi-hint">All submitted project briefs</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head"><span class="kpi-label">New Briefs</span><span class="kpi-dot blue"></span></div>
        <div class="kpi-value tabular" id="kpi-new-leads">—</div>
        <div class="kpi-hint">Awaiting estimator review</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head"><span class="kpi-label">Active Catalog SKUs</span><span class="kpi-dot green"></span></div>
        <div class="kpi-value tabular" id="kpi-active-skus">—</div>
        <div class="kpi-hint">Published to client estimator</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head"><span class="kpi-label">Priced BOQ Items</span><span class="kpi-dot gold"></span></div>
        <div class="kpi-value tabular" id="kpi-priced-skus">—</div>
        <div class="kpi-hint">SKUs with KES unit rate &gt; 0</div>
      </div>
    </section>

    <!-- shadcn Tabs Switcher -->
    <div class="tabs-bar" id="admin-tabs" role="tablist" aria-label="Studio sections">
      <button type="button" class="tab-trigger active" id="tab-leads" data-tab="leads" role="tab" aria-selected="true" aria-controls="panel-leads">
        Leads CRM <span class="tab-count tabular" id="tab-count-leads">0</span>
      </button>
      <button type="button" class="tab-trigger" id="tab-catalog" data-tab="catalog" role="tab" aria-selected="false" aria-controls="panel-catalog">
        Interior BOQ Catalog <span class="tab-count tabular" id="tab-count-catalog">0</span>
      </button>
    </div>

    <!-- Leads CRM Panel -->
    <section class="panel active" id="panel-leads" role="tabpanel" aria-labelledby="tab-leads">
      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <div class="pill-group" id="lead-status-pills" role="group" aria-label="Filter leads by status">
              <button type="button" class="pill-btn active" data-status="All">All</button>
              <button type="button" class="pill-btn" data-status="New">New</button>
              <button type="button" class="pill-btn" data-status="Quoted">Quoted</button>
              <button type="button" class="pill-btn" data-status="Won">Won</button>
            </div>
            <input type="search" class="input input-sm search-input" id="lead-search" placeholder="Search client, ref, or location…" aria-label="Search inquiries">
          </div>
          <div class="toolbar-group">
            <a class="btn btn-outline btn-sm" id="export-leads" href="/api/admin/leads.csv?status=All">Export CSV</a>
            <button type="button" class="btn btn-outline btn-sm" id="refresh-leads">Refresh</button>
          </div>
        </div>
        <div class="table-wrap" id="lead-table-host">
          <div class="empty-state">Loading inquiries…</div>
        </div>
      </div>
    </section>

    <!-- Interior BOQ Catalog Panel -->
    <section class="panel" id="panel-catalog" role="tabpanel" aria-labelledby="tab-catalog" hidden>
      <!-- Add / Edit Catalogue Item Card -->
      <div class="card" id="sku-editor-card">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="sku-form-title">Add Catalogue Item</h2>
            <p class="card-description" id="sku-form-subtitle">Create a new interior SKU or Kenyan BOQ rate in D1 and attach product imagery via R2.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="cancel-edit-sku" hidden>Cancel Edit</button>
        </div>
        <div class="card-body">
          <form id="sku-form" autocomplete="off">
            <input type="hidden" name="id" value="">
            <div class="form-grid">
              <div>
                <label class="field-label" for="sku-code">SKU Code</label>
                <input class="input mono" id="sku-code" name="sku_code" required maxlength="120" placeholder="FL-CEIL-001">
              </div>
              <div>
                <label class="field-label" for="sku-category">Category</label>
                <input class="input" id="sku-category" name="category" required maxlength="120" placeholder="Gypsum Ceilings">
              </div>
              <div>
                <label class="field-label" for="sku-name">Product / BOQ Item Name</label>
                <input class="input" id="sku-name" name="name" required maxlength="240" placeholder="Gypsum Bulkhead Ceiling with Recessed LED Cove">
              </div>
              <div>
                <label class="field-label" for="sku-unit">Unit</label>
                <select class="select" id="sku-unit" name="unit" required>
                  <option value="item">item</option>
                  <option value="m²">m²</option>
                  <option value="linear m">linear m</option>
                  <option value="point">point</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="sku-price">Unit Price (KES)</label>
                <input class="input tabular" id="sku-price" name="unit_price_kes" type="number" min="0" step="1" required value="0">
              </div>
              <div>
                <label class="field-label" for="sku-badge">Badge</label>
                <input class="input" id="sku-badge" name="badge" maxlength="120" placeholder="2026 BOQ Rate">
              </div>
              <div class="form-full">
                <label class="field-label" for="sku-tags">Tags (comma-separated)</label>
                <input class="input" id="sku-tags" name="tags" maxlength="500" placeholder="gypsum, ceiling, lighting">
              </div>
              <div class="form-full">
                <label class="field-label">Direct Image Uploader (R2 Storage · JPEG, PNG, WebP · max 8 MB)</label>
                <div class="upload-zone" data-upload-drop>
                  <img class="upload-preview" data-upload-preview alt="Product preview" hidden>
                  <div class="upload-meta">
                    <input data-image-file type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload product image">
                    <span class="upload-status" data-upload-status>Drop an image here or choose a JPEG, PNG, or WebP file to upload to R2.</span>
                  </div>
                </div>
              </div>
              <div class="form-full">
                <label class="field-label" for="sku-image-url">Or paste an image URL</label>
                <input class="input" id="sku-image-url" name="image_url" maxlength="2048" placeholder="/media/catalog/... or https://...">
              </div>
              <div class="form-full">
                <label class="field-label" for="sku-description">Description</label>
                <textarea class="textarea" id="sku-description" name="description" maxlength="3000" placeholder="Specification, finish grade, and installation scope…"></textarea>
              </div>
              <div class="form-full switch-row">
                <input class="switch-input" id="sku-active" name="active" type="checkbox" checked>
                <label class="field-label" for="sku-active" style="margin:0;cursor:pointer;">Active (visible in public estimator &amp; catalog)</label>
              </div>
              <div class="form-full" style="display:flex;gap:10px;align-items:center;">
                <button type="submit" class="btn btn-primary" id="sku-submit-btn">Add Catalogue Item</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <!-- Catalog Table Card -->
      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" class="input input-sm search-input" id="catalog-search" placeholder="Search SKU, item name, or tags…" aria-label="Search catalog">
            <select class="select select-sm" id="catalog-category-filter" style="width:auto;min-width:190px;" aria-label="Filter by category">
              <option value="All">All Categories</option>
            </select>
          </div>
          <div class="toolbar-group">
            <button type="button" class="btn btn-outline btn-sm" id="refresh-catalog">Refresh</button>
          </div>
        </div>
        <div class="table-wrap" id="catalog-table-host">
          <div class="empty-state">Loading catalog…</div>
        </div>
      </div>
    </section>
  </main>

  <!-- Project Brief Modal -->
  <dialog class="shadcn-dialog" id="brief-dialog" aria-labelledby="brief-title">
    <div class="dialog-shell" id="brief-dialog-content"></div>
  </dialog>

  <!-- Toast Container -->
  <div class="toast-region" id="toast-region" aria-live="polite"></div>

  <script>
    (function () {
      const STATUSES = ['New', 'Quoted', 'Won'];
      const ALLOWED_IMG_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

      const state = {
        leadStatus: 'All',
        leadSearch: '',
        leads: [],
        allLeadsCount: null,
        allNewLeadsCount: null,
        leadsById: new Map(),
        catalog: [],
        catalogSearch: '',
        catalogCategory: 'All',
        editingSkuId: null,
        uploadState: { promise: null, error: null },
        previousFocus: null
      };

      const briefDialog = document.getElementById('brief-dialog');
      const skuForm = document.getElementById('sku-form');

      function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
      }

      function showToast(title, message, variant) {
        const region = document.getElementById('toast-region');
        const el = document.createElement('div');
        el.className = 'toast ' + (variant || 'info');
        el.innerHTML = '<div><span class="toast-title">' + escapeHtml(title) + '</span>' +
          (message ? '<span class="toast-msg">' + escapeHtml(message) + '</span>' : '') + '</div>' +
          '<button type="button" class="toast-close" aria-label="Dismiss">&times;</button>';
        el.querySelector('.toast-close').addEventListener('click', function () { el.remove(); });
        region.appendChild(el);
        setTimeout(function () { if (el.parentNode) el.remove(); }, 4200);
      }

      async function api(path, options) {
        const response = await fetch(path, options);
        const text = await response.text();
        let data = {};
        try { data = text ? JSON.parse(text) : {}; } catch (e) { data = {}; }
        if (!response.ok || data.ok === false) {
          throw new Error(data.error || ('Request failed (' + response.status + ')'));
        }
        return data;
      }

      function parseBriefItems(value) {
        if (Array.isArray(value)) return value.map(function (v) { return String(v).trim(); }).filter(Boolean);
        if (typeof value !== 'string' || !value.trim()) return [];
        const raw = value.trim();
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed.map(function (v) { return String(v).trim(); }).filter(Boolean);
        } catch (e) {}
        return raw.split(/\\s*\\|\\s*|\\r?\\n/).map(function (v) { return v.trim(); }).filter(Boolean);
      }

      function formatDate(value) {
        if (!value) return '—';
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return String(value);
        return d.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' }) +
          ' ' + d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
      }

      function statusBadge(status) {
        const s = STATUSES.indexOf(status) >= 0 ? status : 'New';
        return '<span class="badge badge-' + s.toLowerCase() + '">' + escapeHtml(s) + '</span>';
      }

      function attachmentBadge(lead) {
        if (!lead.attachment_url) return '<span class="cell-sub">None</span>';
        const name = String(lead.attachment_name || lead.attachment_url);
        const isPdf = /\\.pdf(\\?|$)/i.test(name);
        return '<span class="badge">' + (isPdf ? 'PDF' : 'Image') + '</span>';
      }

      function updateKpis() {
        const totalEl = document.getElementById('kpi-total-leads');
        const newEl = document.getElementById('kpi-new-leads');
        const activeEl = document.getElementById('kpi-active-skus');
        const pricedEl = document.getElementById('kpi-priced-skus');

        if (state.allLeadsCount !== null) {
          totalEl.textContent = String(state.allLeadsCount);
          newEl.textContent = String(state.allNewLeadsCount);
          document.getElementById('tab-count-leads').textContent = String(state.allLeadsCount);
        } else {
          totalEl.textContent = String(state.leads.length);
          newEl.textContent = String(state.leads.filter(function (l) { return l.status === 'New'; }).length);
          document.getElementById('tab-count-leads').textContent = String(state.leads.length);
        }

        const activeCount = state.catalog.filter(function (c) { return Number(c.active) === 1; }).length;
        const pricedCount = state.catalog.filter(function (c) { return Number(c.unit_price_kes) > 0; }).length;
        activeEl.textContent = String(activeCount);
        pricedEl.textContent = String(pricedCount);
        document.getElementById('tab-count-catalog').textContent = String(state.catalog.length);
      }

      /* ---------------- LEADS CRM ---------------- */
      function renderLeadsTable() {
        const host = document.getElementById('lead-table-host');
        const query = state.leadSearch.trim().toLowerCase();
        const filtered = state.leads.filter(function (lead) {
          if (!query) return true;
          return [lead.ref, lead.name, lead.email, lead.phone, lead.location, lead.scope]
            .some(function (f) { return String(f || '').toLowerCase().includes(query); });
        });

        if (!filtered.length) {
          host.innerHTML = '<div class="empty-state">No inquiries match your current filter.</div>';
          return;
        }

        host.innerHTML = '<table><thead><tr>' +
          '<th>Ref</th><th>Client &amp; Contact</th><th>Location &amp; Scope</th>' +
          '<th>Attachment</th><th>Status</th><th>Submitted</th><th style="text-align:right;">Action</th>' +
          '</tr></thead><tbody>' +
          filtered.map(function (lead) {
            const itemsCount = parseBriefItems(lead.selected_brief_items).length;
            return '<tr>' +
              '<td><span class="badge badge-mono">' + escapeHtml(lead.ref) + '</span></td>' +
              '<td><span class="cell-main">' + escapeHtml(lead.name) + '</span>' +
              '<span class="cell-sub">' + escapeHtml(lead.phone || '—') + ' · ' + escapeHtml(lead.email || '—') + '</span></td>' +
              '<td><span class="cell-main">' + escapeHtml(lead.location || '—') + '</span>' +
              '<span class="cell-sub">' + escapeHtml(lead.scope || 'Scope not specified') + ' · ' + itemsCount + ' item' + (itemsCount === 1 ? '' : 's') + '</span></td>' +
              '<td>' + attachmentBadge(lead) + '</td>' +
              '<td>' + statusBadge(lead.status) + '</td>' +
              '<td class="tabular" style="font-size:12.5px;color:var(--muted-foreground);">' + escapeHtml(formatDate(lead.submitted_at)) + '</td>' +
              '<td style="text-align:right;"><button type="button" class="btn btn-outline btn-sm" data-open-brief="' + escapeHtml(lead.id) + '">View Brief</button></td>' +
              '</tr>';
          }).join('') +
          '</tbody></table>';
      }

      async function loadLeads() {
        const host = document.getElementById('lead-table-host');
        document.getElementById('export-leads').href = '/api/admin/leads.csv?status=' + encodeURIComponent(state.leadStatus);
        host.innerHTML = '<div class="empty-state">Loading inquiries…</div>';
        try {
          const result = await api('/api/admin/leads?status=' + encodeURIComponent(state.leadStatus));
          state.leads = Array.isArray(result.inquiries) ? result.inquiries : [];
          state.leadsById.clear();
          state.leads.forEach(function (l) { state.leadsById.set(String(l.id), l); });
          if (state.leadStatus === 'All') {
            state.allLeadsCount = state.leads.length;
            state.allNewLeadsCount = state.leads.filter(function (l) { return l.status === 'New'; }).length;
          }
          updateKpis();
          renderLeadsTable();
        } catch (err) {
          host.innerHTML = '<div class="empty-state">Unable to load inquiries.</div>';
          showToast('Failed to load leads', err.message, 'error');
        }
      }

      function renderBriefAttachment(lead) {
        const url = /^\\/media\\/(briefs|catalog)\\/[0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(lead.attachment_url || '')
          ? lead.attachment_url
          : '';
        if (!url) return '<div class="brief-box" style="color:var(--muted-foreground);">No project attachment was provided.</div>';
        const name = String(lead.attachment_name || 'Project Attachment');
        const isImg = /\\.(jpe?g|png|webp)$/i.test(name);
        const safeUrl = escapeHtml(url);
        const safeName = escapeHtml(name);
        return '<div class="attachment-box">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">' +
          '<div><strong>' + safeName + '</strong><span class="cell-sub">' + (isImg ? 'Image attachment' : 'PDF / Document attachment') + '</span></div>' +
          '<div style="display:flex;gap:8px;">' +
          '<a class="btn btn-outline btn-sm" href="' + safeUrl + '" target="_blank" rel="noopener noreferrer">Open File</a>' +
          '<a class="btn btn-primary btn-sm" href="' + safeUrl + '" download="' + safeName + '">Download</a>' +
          '</div></div>' +
          (isImg ? '<a href="' + safeUrl + '" target="_blank" rel="noopener noreferrer"><img src="' + safeUrl + '" alt="' + safeName + '" loading="lazy"></a>' : '') +
          '</div>';
      }

      function openBriefDialog(lead) {
        const items = parseBriefItems(lead.selected_brief_items);
        const phone = String(lead.phone || '');
        const tel = phone.replace(/[^\\d+*#,;]/g, '');
        const email = String(lead.email || '');
        const safeStatus = STATUSES.indexOf(lead.status) >= 0 ? lead.status : 'New';

        document.getElementById('brief-dialog-content').innerHTML =
          '<div class="dialog-header">' +
          '<div><h2 class="dialog-title" id="brief-title">Project Brief · ' + escapeHtml(lead.ref) + '</h2>' +
          '<p class="dialog-subtitle">Submitted ' + escapeHtml(formatDate(lead.submitted_at)) + '</p></div>' +
          '<div style="display:flex;align-items:center;gap:8px;">' + statusBadge(safeStatus) +
          '<button type="button" class="btn btn-outline btn-sm" data-close-brief>Close</button></div>' +
          '</div>' +
          '<div class="dialog-body">' +
          '<section class="brief-section"><h3>Client &amp; Site Details</h3><div class="brief-grid">' +
          '<div class="brief-kv"><strong>Client</strong><span>' + escapeHtml(lead.name || '—') + '</span></div>' +
          '<div class="brief-kv"><strong>Phone</strong>' + (tel ? '<a href="tel:' + escapeHtml(tel) + '">' + escapeHtml(phone) + '</a>' : '<span>—</span>') + '</div>' +
          '<div class="brief-kv"><strong>Email</strong>' + (email ? '<a href="mailto:' + encodeURIComponent(email) + '">' + escapeHtml(email) + '</a>' : '<span>—</span>') + '</div>' +
          '<div class="brief-kv"><strong>Location</strong><span>' + escapeHtml(lead.location || '—') + '</span></div>' +
          '<div class="brief-kv"><strong>Scope</strong><span>' + escapeHtml(lead.scope || 'Not specified') + '</span></div>' +
          '</div></section>' +
          '<section class="brief-section"><h3>Estimator Summary</h3><div class="brief-box">' +
          escapeHtml(lead.estimator_summary || 'No estimator summary provided.') + '</div></section>' +
          '<section class="brief-section"><h3>Selected Brief Items</h3><ul class="brief-items">' +
          (items.length ? items.map(function (i) { return '<li>' + escapeHtml(i) + '</li>'; }).join('') : '<li style="color:var(--muted-foreground);">No items selected.</li>') +
          '</ul></section>' +
          '<section class="brief-section"><h3>Project Notes</h3><div class="brief-box">' +
          escapeHtml(lead.notes || 'No additional notes.') + '</div></section>' +
          '<section class="brief-section"><h3>Attachment</h3>' + renderBriefAttachment(lead) + '</section>' +
          '<section class="brief-section"><h3>Manage Inquiry</h3>' +
          '<form class="brief-edit-form" data-id="' + escapeHtml(lead.id) + '" style="display:grid;gap:12px;">' +
          '<div><label class="field-label" for="brief-status">Pipeline Status</label>' +
          '<select class="select" id="brief-status" name="status">' +
          STATUSES.map(function (s) {
            return '<option value="' + s + '"' + (s === safeStatus ? ' selected' : '') + '>' + s + '</option>';
          }).join('') +
          '</select></div>' +
          '<div><label class="field-label" for="brief-admin-notes">Admin Notes</label>' +
          '<textarea class="textarea" id="brief-admin-notes" name="admin_notes" maxlength="5000" placeholder="Internal estimator notes, site visit schedule, or quote reference…">' +
          escapeHtml(lead.admin_notes || '') + '</textarea></div>' +
          '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
          '<button type="button" class="btn btn-outline" data-close-brief>Cancel</button>' +
          '<button type="submit" class="btn btn-primary">Save Changes</button>' +
          '</div></form></section>' +
          '</div>';

        briefDialog.showModal();
        const closeBtn = briefDialog.querySelector('[data-close-brief]');
        if (closeBtn) closeBtn.focus();
      }

      /* ---------------- INTERIOR BOQ CATALOG ---------------- */
      function setUploadStatus(text, tone) {
        const el = skuForm.querySelector('[data-upload-status]');
        if (!el) return;
        el.textContent = text;
        el.classList.remove('error', 'ok');
        if (tone === 'error') el.classList.add('error');
        if (tone === 'ok') el.classList.add('ok');
      }

      function updateImagePreview(url) {
        const preview = skuForm.querySelector('[data-upload-preview]');
        if (!preview) return;
        if (url) {
          preview.src = url;
          preview.hidden = false;
        } else {
          preview.hidden = true;
          preview.removeAttribute('src');
        }
      }

      function uploadCatalogImage(file) {
        state.uploadState = { promise: null, error: null };
        const fileInput = skuForm.querySelector('[data-image-file]');
        const imageField = skuForm.elements.image_url;

        if (!ALLOWED_IMG_TYPES.has(String(file.type || '').toLowerCase())) {
          const err = new Error('Please choose a JPEG, PNG, or WebP image.');
          state.uploadState.error = err;
          setUploadStatus(err.message, 'error');
          return Promise.reject(err);
        }
        if (file.size > 8 * 1024 * 1024) {
          const err = new Error('Image must be 8 MB or smaller.');
          state.uploadState.error = err;
          setUploadStatus(err.message, 'error');
          return Promise.reject(err);
        }
        if (file.size === 0) {
          const err = new Error('Selected file is empty.');
          state.uploadState.error = err;
          setUploadStatus(err.message, 'error');
          return Promise.reject(err);
        }

        const prevUrl = imageField.value;
        const localUrl = URL.createObjectURL(file);
        updateImagePreview(localUrl);
        if (fileInput) fileInput.disabled = true;
        setUploadStatus('Uploading image to R2…', '');

        const task = (async function () {
          try {
            const fd = new FormData();
            fd.append('file', file, file.name);
            const result = await api('/api/admin/upload', { method: 'POST', body: fd });
            if (typeof result.url !== 'string') throw new Error('Upload did not return a media URL.');
            imageField.value = result.url;
            updateImagePreview(result.url);
            setUploadStatus('Uploaded to R2: ' + result.url, 'ok');
            showToast('Image uploaded', 'Attached ' + file.name + ' from R2.', 'success');
          } finally {
            if (fileInput) fileInput.disabled = false;
          }
        })();

        state.uploadState.promise = task;
        task.then(function () {
          state.uploadState.promise = null;
          URL.revokeObjectURL(localUrl);
        }, function (err) {
          state.uploadState.promise = null;
          state.uploadState.error = err;
          URL.revokeObjectURL(localUrl);
          updateImagePreview(prevUrl);
          setUploadStatus(err.message, 'error');
          showToast('Upload failed', err.message, 'error');
        });
        return task;
      }

      function parseTagsInput(tagsJson) {
        try {
          const arr = JSON.parse(tagsJson || '[]');
          return Array.isArray(arr) ? arr.join(', ') : '';
        } catch (e) {
          return '';
        }
      }

      function resetSkuForm() {
        state.editingSkuId = null;
        state.uploadState = { promise: null, error: null };
        skuForm.reset();
        skuForm.elements.id.value = '';
        skuForm.elements.unit.value = 'item';
        skuForm.elements.unit_price_kes.value = '0';
        skuForm.elements.active.checked = true;
        updateImagePreview('');
        setUploadStatus('Drop an image here or choose a JPEG, PNG, or WebP file to upload to R2.', '');
        document.getElementById('sku-form-title').textContent = 'Add Catalogue Item';
        document.getElementById('sku-form-subtitle').textContent = 'Create a new interior SKU or Kenyan BOQ rate in D1 and attach product imagery via R2.';
        document.getElementById('sku-submit-btn').textContent = 'Add Catalogue Item';
        document.getElementById('cancel-edit-sku').hidden = true;
      }

      function startEditSku(item) {
        state.editingSkuId = String(item.id);
        state.uploadState = { promise: null, error: null };
        skuForm.elements.id.value = item.id;
        skuForm.elements.sku_code.value = item.sku_code || '';
        skuForm.elements.category.value = item.category || '';
        skuForm.elements.name.value = item.name || '';
        const unitSel = skuForm.elements.unit;
        if (!Array.from(unitSel.options).some(function (o) { return o.value === item.unit; })) {
          const opt = document.createElement('option');
          opt.value = item.unit || 'item';
          opt.textContent = item.unit || 'item';
          unitSel.appendChild(opt);
        }
        unitSel.value = item.unit || 'item';
        skuForm.elements.unit_price_kes.value = Number(item.unit_price_kes || 0);
        skuForm.elements.badge.value = item.badge || '';
        skuForm.elements.tags.value = parseTagsInput(item.tags_json);
        skuForm.elements.image_url.value = item.image_url || '';
        skuForm.elements.description.value = item.description || '';
        skuForm.elements.active.checked = Number(item.active) === 1;
        updateImagePreview(item.image_url || '');
        setUploadStatus(item.image_url ? 'Current image attached.' : 'Drop an image here or choose a JPEG, PNG, or WebP file to upload to R2.', '');
        document.getElementById('sku-form-title').textContent = 'Edit Catalogue Item · ' + (item.sku_code || '');
        document.getElementById('sku-form-subtitle').textContent = 'Updating existing SKU in D1. Upload a new image or edit fields below.';
        document.getElementById('sku-submit-btn').textContent = 'Save Changes';
        document.getElementById('cancel-edit-sku').hidden = false;
        document.getElementById('sku-editor-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      function buildSkuPayload() {
        const fd = new FormData(skuForm);
        const tags = String(fd.get('tags') || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        return {
          sku_code: String(fd.get('sku_code') || '').trim(),
          category: String(fd.get('category') || '').trim(),
          name: String(fd.get('name') || '').trim(),
          unit: String(fd.get('unit') || 'item').trim(),
          unit_price_kes: Number(fd.get('unit_price_kes') || 0),
          badge: String(fd.get('badge') || '').trim(),
          tags_json: JSON.stringify(tags),
          image_url: String(fd.get('image_url') || '').trim(),
          description: String(fd.get('description') || '').trim(),
          active: skuForm.elements.active.checked ? 1 : 0
        };
      }

      function populateCategoryFilter() {
        const select = document.getElementById('catalog-category-filter');
        const current = state.catalogCategory;
        const categories = Array.from(new Set(state.catalog.map(function (c) { return c.category; }).filter(Boolean))).sort();
        select.innerHTML = '<option value="All">All Categories (' + state.catalog.length + ')</option>' +
          categories.map(function (cat) {
            return '<option value="' + escapeHtml(cat) + '">' + escapeHtml(cat) + '</option>';
          }).join('');
        select.value = categories.indexOf(current) >= 0 ? current : 'All';
        state.catalogCategory = select.value;
      }

      function renderCatalogTable() {
        const host = document.getElementById('catalog-table-host');
        const q = state.catalogSearch.trim().toLowerCase();
        const filtered = state.catalog.filter(function (item) {
          if (state.catalogCategory !== 'All' && item.category !== state.catalogCategory) return false;
          if (!q) return true;
          return [item.sku_code, item.name, item.category, item.badge, item.tags_json]
            .some(function (f) { return String(f || '').toLowerCase().includes(q); });
        });

        if (!filtered.length) {
          host.innerHTML = '<div class="empty-state">No catalog items match your search or category filter.</div>';
          return;
        }

        host.innerHTML = '<table><thead><tr>' +
          '<th>Image</th><th>SKU</th><th>Name &amp; Category</th><th>Unit Rate (KES)</th>' +
          '<th>Status</th><th style="text-align:right;">Actions</th>' +
          '</tr></thead><tbody>' +
          filtered.map(function (item) {
            const isActive = Number(item.active) === 1;
            const price = Number(item.unit_price_kes || 0);
            const rateHtml = price > 0
              ? '<span class="cell-main tabular">KES ' + price.toLocaleString('en-KE') + '</span><span class="cell-sub">per ' + escapeHtml(item.unit) + '</span>'
              : '<span class="badge badge-unpriced">Unpriced</span><span class="cell-sub">per ' + escapeHtml(item.unit) + '</span>';
            const thumbHtml = item.image_url
              ? '<img class="sku-thumb" src="' + escapeHtml(item.image_url) + '" alt="' + escapeHtml(item.name) + '" loading="lazy">'
              : '<div class="sku-thumb-empty">NO IMG</div>';
            return '<tr>' +
              '<td>' + thumbHtml + '</td>' +
              '<td><span class="badge badge-mono">' + escapeHtml(item.sku_code) + '</span></td>' +
              '<td><span class="cell-main">' + escapeHtml(item.name) + '</span>' +
              '<span class="cell-sub">' + escapeHtml(item.category) + (item.badge ? ' · <strong>' + escapeHtml(item.badge) + '</strong>' : '') + '</span></td>' +
              '<td>' + rateHtml + '</td>' +
              '<td><button type="button" class="badge ' + (isActive ? 'badge-active' : 'badge-inactive') + '" data-toggle-active="' + escapeHtml(item.id) + '" style="cursor:pointer;" title="Toggle active status">' +
              (isActive ? 'Active' : 'Inactive') + '</button></td>' +
              '<td style="text-align:right;white-space:nowrap;">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-sku="' + escapeHtml(item.id) + '">Edit</button> ' +
              '<button type="button" class="btn btn-destructive btn-sm" data-delete-sku="' + escapeHtml(item.id) + '">Delete</button>' +
              '</td></tr>';
          }).join('') +
          '</tbody></table>';
      }

      async function loadCatalog() {
        const host = document.getElementById('catalog-table-host');
        host.innerHTML = '<div class="empty-state">Loading catalog…</div>';
        try {
          const result = await api('/api/admin/catalog');
          state.catalog = Array.isArray(result.catalog) ? result.catalog : [];
          populateCategoryFilter();
          updateKpis();
          renderCatalogTable();
        } catch (err) {
          host.innerHTML = '<div class="empty-state">Unable to load catalog.</div>';
          showToast('Failed to load catalog', err.message, 'error');
        }
      }

      /* ---------------- EVENT WIRING ---------------- */
      document.getElementById('admin-tabs').addEventListener('click', function (e) {
        const btn = e.target.closest && e.target.closest('button[data-tab]');
        if (!btn) return;
        const target = btn.dataset.tab;
        const targetPanel = document.getElementById('panel-' + target);
        if (!targetPanel) return;
        document.querySelectorAll('#admin-tabs .tab-trigger').forEach(function (t) {
          const active = t === btn;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.panel').forEach(function (p) {
          const active = p === targetPanel;
          p.classList.toggle('active', active);
          p.hidden = !active;
        });
      });

      document.getElementById('lead-status-pills').addEventListener('click', function (e) {
        const btn = e.target.closest && e.target.closest('button[data-status]');
        if (!btn) return;
        state.leadStatus = btn.dataset.status;
        document.querySelectorAll('#lead-status-pills .pill-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        loadLeads();
      });

      document.getElementById('lead-search').addEventListener('input', function (e) {
        state.leadSearch = e.target.value;
        renderLeadsTable();
      });

      document.getElementById('refresh-leads').addEventListener('click', loadLeads);
      document.getElementById('refresh-catalog').addEventListener('click', loadCatalog);
      document.getElementById('refresh-all').addEventListener('click', function () {
        loadLeads();
        loadCatalog();
      });

      document.getElementById('lead-table-host').addEventListener('click', function (e) {
        const btn = e.target.closest && e.target.closest('[data-open-brief]');
        if (!btn) return;
        const lead = state.leadsById.get(String(btn.dataset.openBrief));
        if (!lead) return;
        state.previousFocus = btn;
        openBriefDialog(lead);
      });

      briefDialog.addEventListener('click', function (e) {
        const closeBtn = e.target.closest && e.target.closest('[data-close-brief]');
        if (e.target === briefDialog || closeBtn) briefDialog.close();
      });
      briefDialog.addEventListener('close', function () {
        if (state.previousFocus && document.contains(state.previousFocus)) state.previousFocus.focus();
        state.previousFocus = null;
      });
      briefDialog.addEventListener('submit', async function (e) {
        const form = e.target.closest && e.target.closest('.brief-edit-form');
        if (!form) return;
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        try {
          await api('/api/admin/leads/' + encodeURIComponent(form.dataset.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              status: form.elements.status.value,
              admin_notes: form.elements.admin_notes.value
            })
          });
          showToast('Inquiry updated', 'Lead status and admin notes saved.', 'success');
          briefDialog.close();
          await loadLeads();
        } catch (err) {
          showToast('Update failed', err.message, 'error');
          submitBtn.disabled = false;
        }
      });

      // Image Uploader bindings
      (function bindUploader() {
        const zone = skuForm.querySelector('[data-upload-drop]');
        const fileInput = skuForm.querySelector('[data-image-file]');
        const imageField = skuForm.elements.image_url;

        fileInput.addEventListener('change', function () {
          const file = fileInput.files && fileInput.files[0];
          fileInput.value = '';
          if (file) uploadCatalogImage(file).catch(function () {});
        });
        zone.addEventListener('dragover', function (e) {
          e.preventDefault();
          zone.classList.add('dragging');
        });
        zone.addEventListener('dragleave', function (e) {
          if (!zone.contains(e.relatedTarget)) zone.classList.remove('dragging');
        });
        zone.addEventListener('drop', function (e) {
          e.preventDefault();
          zone.classList.remove('dragging');
          const file = e.dataTransfer && e.dataTransfer.files[0];
          if (file) uploadCatalogImage(file).catch(function () {});
        });
        imageField.addEventListener('input', function () {
          if (state.uploadState && !state.uploadState.promise) state.uploadState.error = null;
          const val = imageField.value.trim();
          updateImagePreview(val);
          setUploadStatus(val ? 'Image URL set.' : 'Drop an image here or choose a JPEG, PNG, or WebP file to upload to R2.', '');
        });
      })();

      document.getElementById('cancel-edit-sku').addEventListener('click', resetSkuForm);

      skuForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const submitBtn = document.getElementById('sku-submit-btn');
        submitBtn.disabled = true;
        try {
          if (state.uploadState.promise) await state.uploadState.promise;
          if (state.uploadState.error) throw state.uploadState.error;

          const payload = buildSkuPayload();
          if (state.editingSkuId) {
            await api('/api/admin/catalog/' + encodeURIComponent(state.editingSkuId), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            showToast('SKU updated', payload.sku_code + ' saved to catalog.', 'success');
          } else {
            await api('/api/admin/catalog', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            showToast('SKU created', payload.sku_code + ' added to catalog.', 'success');
          }
          resetSkuForm();
          await loadCatalog();
        } catch (err) {
          showToast('Save failed', err.message, 'error');
        } finally {
          submitBtn.disabled = false;
        }
      });

      document.getElementById('catalog-search').addEventListener('input', function (e) {
        state.catalogSearch = e.target.value;
        renderCatalogTable();
      });

      document.getElementById('catalog-category-filter').addEventListener('change', function (e) {
        state.catalogCategory = e.target.value;
        renderCatalogTable();
      });

      document.getElementById('catalog-table-host').addEventListener('click', async function (e) {
        const editBtn = e.target.closest && e.target.closest('[data-edit-sku]');
        if (editBtn) {
          const item = state.catalog.find(function (c) { return String(c.id) === String(editBtn.dataset.editSku); });
          if (item) startEditSku(item);
          return;
        }

        const toggleBtn = e.target.closest && e.target.closest('[data-toggle-active]');
        if (toggleBtn) {
          const item = state.catalog.find(function (c) { return String(c.id) === String(toggleBtn.dataset.toggleActive); });
          if (!item) return;
          const nextActive = Number(item.active) === 1 ? 0 : 1;
          toggleBtn.disabled = true;
          try {
            await api('/api/admin/catalog/' + encodeURIComponent(item.id), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ active: nextActive })
            });
            showToast('Status updated', item.sku_code + ' is now ' + (nextActive ? 'Active' : 'Inactive') + '.', 'success');
            await loadCatalog();
          } catch (err) {
            showToast('Toggle failed', err.message, 'error');
            toggleBtn.disabled = false;
          }
          return;
        }

        const delBtn = e.target.closest && e.target.closest('[data-delete-sku]');
        if (delBtn) {
          const item = state.catalog.find(function (c) { return String(c.id) === String(delBtn.dataset.deleteSku); });
          if (!item) return;
          if (!window.confirm('Delete SKU "' + item.sku_code + ' · ' + item.name + '"? This cannot be undone.')) return;
          delBtn.disabled = true;
          try {
            await api('/api/admin/catalog/' + encodeURIComponent(item.id), { method: 'DELETE' });
            if (state.editingSkuId === String(item.id)) resetSkuForm();
            showToast('SKU deleted', item.sku_code + ' removed from catalog.', 'success');
            await loadCatalog();
          } catch (err) {
            showToast('Delete failed', err.message, 'error');
            delBtn.disabled = false;
          }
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
