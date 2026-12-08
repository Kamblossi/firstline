const LEAD_PREFIX = 'lead:';
const SUPPORTED_LANGS = new Set(['en', 'fr', 'pt', 'it', 'es', 'ar']);
const GEO_COUNTRY_LANG = {
  FR: 'fr',
  PT: 'pt',
  IT: 'it',
  ES: 'es',
  AE: 'ar'
};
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
  'collection',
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
const COLLECTION_ORDER = [
  'Hospitality & Commercial',
  'Wall Cladding & Ceilings',
  'Kitchens & Wardrobes',
  'Porcelain & Tiles',
  'Doors',
  'Stone & Slabs',
  'Sanitary Ware & Bathroom',
  'Furniture',
  'Decorative Lighting',
  'Artwork & Wall Decor'
];
function collectionRank(name) {
  const idx = COLLECTION_ORDER.indexOf(name);
  return idx === -1 ? 999 : idx;
}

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

async function isAdminAuthorized(request, env) {
  if (!env.ADMIN_PASSCODE || env.ADMIN_PASSCODE.length < 16) return false;
  if (isAuthorized(request, env.ADMIN_PASSCODE)) return true;
  const token = readCookieValue(request.headers.get('cookie'), 'fl_admin_session');
  if (!token) return false;
  const session = await verifyPortalToken(token, env.ADMIN_PASSCODE);
  return Boolean(session && session.role === 'admin');
}

async function requireAdmin(request, env) {
  if (!env.ADMIN_PASSCODE || env.ADMIN_PASSCODE.length < 16) {
    return jsonResponse(
      { ok: false, error: 'Admin access is not configured. Set ADMIN_PASSCODE to at least 16 characters.' },
      503
    );
  }
  if (!(await isAdminAuthorized(request, env))) {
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
      `SELECT sku_code, collection, category, name, unit, unit_price_kes, description,
        image_url, badge, tags_json
       FROM catalog_skus
       WHERE active = 1
       ORDER BY collection, category, name`
    ).all();
    results.sort((a, b) => {
      const ra = collectionRank(a.collection);
      const rb = collectionRank(b.collection);
      if (ra !== rb) return ra - rb;
      const ca = String(a.category || '').localeCompare(String(b.category || ''));
      if (ca !== 0) return ca;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
    const collMap = new Map();
    for (const row of results) {
      const c = row.collection || 'General';
      collMap.set(c, (collMap.get(c) || 0) + 1);
    }
    const collections = Array.from(collMap.entries())
      .sort((a, b) => collectionRank(a[0]) - collectionRank(b[0]) || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
    return jsonResponse({ ok: true, collections, catalog: results });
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
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' https: data: blob:"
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
      `SELECT i.id, i.ref, i.name, i.phone, i.email, i.location, i.scope, i.selected_brief_items,
        i.estimator_summary, i.notes, i.attachment_name, i.attachment_url, i.status,
        i.admin_notes, i.submitted_at, p.portal_pin AS portal_pin
       FROM inquiries i
       LEFT JOIN projects p ON p.reference_id = i.ref
       WHERE (? = 'All' OR i.status = ?)
       ORDER BY i.submitted_at DESC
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
    let portalInfo = null;
    if (status === 'Won') {
      portalInfo = await ensureProjectForInquiry(env.DB, id);
    }
    return jsonResponse({ ok: true, portal: portalInfo });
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
  const collection = readText(merged, 'collection', 120) || 'General';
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
    collection,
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
       ORDER BY collection, category, name`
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
        id, sku_code, collection, category, name, unit, unit_price_kes, description,
        image_url, active, badge, tags_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        data.sku_code,
        data.collection,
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
       SET sku_code = ?, collection = ?, category = ?, name = ?, unit = ?, unit_price_kes = ?,
         description = ?, image_url = ?, active = ?, badge = ?, tags_json = ?
       WHERE id = ?`
    )
      .bind(
        data.sku_code,
        data.collection,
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
    /^\/media\/(catalog|briefs)\/([A-Za-z0-9][A-Za-z0-9._\/-]{0,200})$/
  );
  if (!match || match[2].includes('..') || match[2].includes('//')) {
    return jsonResponse({ ok: false, error: 'Media object not found.' }, 404);
  }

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

  if (path === '/api/admin/projects') {
    if (request.method !== 'GET') return methodNotAllowed('GET');
    return adminListProjects(env);
  }

  const projMatch = path.match(/^\/api\/admin\/projects\/([A-Za-z0-9_-]{1,80})$/);
  if (projMatch) {
    if (request.method === 'GET') return adminGetProject(env, projMatch[1]);
    if (request.method === 'PATCH') return adminUpdateProject(request, env, projMatch[1]);
    return methodNotAllowed('GET, PATCH');
  }

  const projSubMatch = path.match(/^\/api\/admin\/projects\/([A-Za-z0-9_-]{1,80})\/(updates|variations|payments|documents)$/);
  if (projSubMatch) {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    return adminCreateProjectSubItem(request, env, projSubMatch[1], projSubMatch[2]);
  }

  const projSubPatchMatch = path.match(/^\/api\/admin\/projects\/([A-Za-z0-9_-]{1,80})\/(payments|snags)\/([A-Za-z0-9_-]{1,80})$/);
  if (projSubPatchMatch) {
    if (request.method !== 'PATCH') return methodNotAllowed('PATCH');
    return adminUpdateProjectSubItem(request, env, projSubPatchMatch[1], projSubPatchMatch[2], projSubPatchMatch[3]);
  }

  return jsonResponse({ ok: false, error: 'Admin endpoint not found.' }, 404);
}

const PORTAL_STAGES = [
  'Brief & Site Survey',
  'BOQ & Design Approval',
  'Factory Fabrication & Procurement',
  'On-Site Installation',
  'Snagging & Handover'
];

function generatePortalPin() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

async function ensureProjectForInquiry(db, inquiryId) {
  const inquiry = await db.prepare(
    'SELECT id, ref, name, email, phone, location, scope, selected_brief_items FROM inquiries WHERE id = ?'
  ).bind(inquiryId).first();
  if (!inquiry) return null;

  const existing = await db.prepare(
    'SELECT reference_id, portal_pin FROM projects WHERE reference_id = ?'
  ).bind(inquiry.ref).first();
  if (existing) return existing;

  const projectId = 'proj-' + crypto.randomUUID().slice(0, 8);
  const pin = generatePortalPin();
  const unitLabel = inquiry.location ? (inquiry.location + ' — ' + (inquiry.scope || 'Turnkey Fit-Out')) : (inquiry.scope || 'Turnkey Fit-Out');
  const briefItems = parseSelectedBriefItems(inquiry.selected_brief_items).map((item) => ({
    sku: 'BRIEF',
    title: item,
    qty: 1,
    unit: 'lot',
    rate_kes: 0,
    total_kes: 0
  }));

  await db.prepare(
    `INSERT INTO projects (
      id, reference_id, unit_label, client_name, client_email, client_phone, portal_pin,
      current_stage, target_handover_date, site_lead_name, site_lead_phone, stage_notes, approved_boq_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Brief & Site Survey', '', 'Firstline Kenya Site Desk', '+254 725 366 284', ?, ?, CURRENT_TIMESTAMP)`
  ).bind(
    projectId,
    inquiry.ref,
    unitLabel.slice(0, 180),
    inquiry.name || '',
    inquiry.email || '',
    inquiry.phone || '',
    pin,
    'Project portal activated. Site survey and BOQ confirmation underway.',
    JSON.stringify(briefItems)
  ).run();

  for (let idx = 0; idx < PORTAL_STAGES.length; idx += 1) {
    const stageName = PORTAL_STAGES[idx];
    const msStatus = idx === 0 ? 'in_progress' : 'upcoming';
    await db.prepare(
      `INSERT INTO project_milestones (id, reference_id, stage_name, stage_order, status, target_date, completed_date, summary)
       VALUES (?, ?, ?, ?, ?, '', '', ?)`
    ).bind(
      'ms-' + crypto.randomUUID().slice(0, 8),
      inquiry.ref,
      stageName,
      idx + 1,
      msStatus,
      idx === 0 ? 'Initial client brief received; site measurement scheduling.' : ''
    ).run();
  }

  return { reference_id: inquiry.ref, portal_pin: pin };
}

async function fetchProjectBundle(db, referenceId) {
  const project = await db.prepare('SELECT * FROM projects WHERE reference_id = ?').bind(referenceId).first();
  if (!project) return null;

  const [milestones, updates, variations, payments, documents, snags] = await Promise.all([
    db.prepare('SELECT * FROM project_milestones WHERE reference_id = ? ORDER BY stage_order ASC').bind(referenceId).all(),
    db.prepare('SELECT * FROM project_updates WHERE reference_id = ? ORDER BY created_at DESC').bind(referenceId).all(),
    db.prepare('SELECT * FROM project_variations WHERE reference_id = ? ORDER BY created_at DESC').bind(referenceId).all(),
    db.prepare('SELECT * FROM project_payments WHERE reference_id = ? ORDER BY id ASC').bind(referenceId).all(),
    db.prepare('SELECT * FROM project_documents WHERE reference_id = ? ORDER BY uploaded_at DESC').bind(referenceId).all(),
    db.prepare('SELECT * FROM project_snags WHERE reference_id = ? ORDER BY created_at DESC').bind(referenceId).all()
  ]);

  let approvedBoq = [];
  try {
    approvedBoq = JSON.parse(project.approved_boq_json || '[]');
  } catch {
    approvedBoq = [];
  }

  return {
    project: { ...project, approved_boq: Array.isArray(approvedBoq) ? approvedBoq : [] },
    milestones: milestones.results || [],
    updates: updates.results || [],
    variations: variations.results || [],
    payments: payments.results || [],
    documents: documents.results || [],
    snags: snags.results || []
  };
}

async function adminListProjects(env) {
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, reference_id, unit_label, client_name, client_email, client_phone, portal_pin, current_stage, target_handover_date, updated_at FROM projects ORDER BY updated_at DESC LIMIT 200'
    ).all();
    return jsonResponse({ ok: true, projects: results || [] });
  } catch (error) {
    console.error('Unable to list projects.', error);
    return jsonResponse({ ok: false, error: 'Unable to list projects.' }, 500);
  }
}

async function adminGetProject(env, referenceId) {
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);
  try {
    const bundle = await fetchProjectBundle(env.DB, referenceId);
    if (!bundle) return jsonResponse({ ok: false, error: 'Project not found.' }, 404);
    return jsonResponse({ ok: true, ...bundle });
  } catch (error) {
    console.error('Unable to load project.', error);
    return jsonResponse({ ok: false, error: 'Unable to load project.' }, 500);
  }
}

async function adminUpdateProject(request, env, referenceId) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  try {
    const body = await parseJsonBody(request);
    const unitLabel = readText(body, 'unit_label', 200, true);
    const currentStage = readText(body, 'current_stage', 100, true);
    if (!PORTAL_STAGES.includes(currentStage)) {
      throw new HttpError(400, 'Invalid project stage.');
    }
    const targetHandover = readText(body, 'target_handover_date', 40);
    const siteLeadName = readText(body, 'site_lead_name', 120);
    const siteLeadPhone = readText(body, 'site_lead_phone', 60);
    const stageNotes = readText(body, 'stage_notes', 2000);

    const res = await env.DB.prepare(
      `UPDATE projects
       SET unit_label = ?, current_stage = ?, target_handover_date = ?, site_lead_name = ?, site_lead_phone = ?, stage_notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE reference_id = ?`
    ).bind(unitLabel, currentStage, targetHandover, siteLeadName, siteLeadPhone, stageNotes, referenceId).run();

    if (!res.meta || res.meta.changes === 0) {
      return jsonResponse({ ok: false, error: 'Project not found.' }, 404);
    }

    const activeIdx = PORTAL_STAGES.indexOf(currentStage);
    for (let i = 0; i < PORTAL_STAGES.length; i += 1) {
      const st = i < activeIdx ? 'completed' : (i === activeIdx ? 'in_progress' : 'upcoming');
      await env.DB.prepare(
        'UPDATE project_milestones SET status = ? WHERE reference_id = ? AND stage_order = ?'
      ).bind(st, referenceId, i + 1).run();
    }

    const bundle = await fetchProjectBundle(env.DB, referenceId);
    return jsonResponse({ ok: true, ...bundle });
  } catch (error) {
    if (error instanceof HttpError) return jsonResponse({ ok: false, error: error.message }, error.status);
    console.error('Unable to update project.', error);
    return jsonResponse({ ok: false, error: 'Unable to update project.' }, 500);
  }
}

async function adminCreateProjectSubItem(request, env, referenceId, kind) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  try {
    const body = await parseJsonBody(request);
    const id = kind.slice(0, 3) + '-' + crypto.randomUUID().slice(0, 8);

    if (kind === 'updates') {
      const title = readText(body, 'title', 200, true);
      const category = readText(body, 'category', 60) || 'Site First-Fix';
      const notes = readText(body, 'notes', 2000);
      const mediaUrl = readText(body, 'media_url', 2048);
      await env.DB.prepare(
        'INSERT INTO project_updates (id, reference_id, title, category, notes, media_url, created_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)'
      ).bind(id, referenceId, title, category, notes, mediaUrl).run();
    } else if (kind === 'variations') {
      const title = readText(body, 'title', 200, true);
      const description = readText(body, 'description', 2000);
      const amountKes = Number(body.amount_kes);
      if (!Number.isFinite(amountKes) || amountKes < 0) throw new HttpError(400, 'Amount (KES) must be zero or positive.');
      await env.DB.prepare(
        "INSERT INTO project_variations (id, reference_id, title, description, amount_kes, status, approved_at, created_at) VALUES (?, ?, ?, ?, ?, 'pending_approval', '', CURRENT_TIMESTAMP)"
      ).bind(id, referenceId, title, description, amountKes).run();
    } else if (kind === 'payments') {
      const label = readText(body, 'installment_label', 200, true);
      const amountKes = Number(body.amount_kes);
      if (!Number.isFinite(amountKes) || amountKes < 0) throw new HttpError(400, 'Amount (KES) must be zero or positive.');
      const status = ['paid', 'due', 'upcoming'].includes(body.status) ? body.status : 'upcoming';
      const dueDate = readText(body, 'due_date', 40);
      const paidDate = status === 'paid' ? (readText(body, 'paid_date', 40) || new Date().toISOString().slice(0, 10)) : '';
      const receiptUrl = readText(body, 'receipt_url', 2048);
      await env.DB.prepare(
        'INSERT INTO project_payments (id, reference_id, installment_label, amount_kes, status, due_date, paid_date, receipt_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, referenceId, label, amountKes, status, dueDate, paidDate, receiptUrl).run();
    } else if (kind === 'documents') {
      const docTitle = readText(body, 'doc_title', 200, true);
      const docType = readText(body, 'doc_type', 60) || 'Floorplan';
      const fileUrl = readText(body, 'file_url', 2048, true);
      await env.DB.prepare(
        'INSERT INTO project_documents (id, reference_id, doc_title, doc_type, file_url, uploaded_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)'
      ).bind(id, referenceId, docTitle, docType, fileUrl).run();
    }

    const bundle = await fetchProjectBundle(env.DB, referenceId);
    return jsonResponse({ ok: true, id, ...bundle }, 201);
  } catch (error) {
    if (error instanceof HttpError) return jsonResponse({ ok: false, error: error.message }, error.status);
    console.error('Unable to add project item.', error);
    return jsonResponse({ ok: false, error: 'Unable to add project item.' }, 500);
  }
}

async function adminUpdateProjectSubItem(request, env, referenceId, kind, itemId) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);

  try {
    const body = await parseJsonBody(request);
    if (kind === 'payments') {
      const status = ['paid', 'due', 'upcoming'].includes(body.status) ? body.status : 'paid';
      const paidDate = status === 'paid' ? (readText(body, 'paid_date', 40) || new Date().toISOString().slice(0, 10)) : '';
      await env.DB.prepare(
        'UPDATE project_payments SET status = ?, paid_date = ? WHERE id = ? AND reference_id = ?'
      ).bind(status, paidDate, itemId, referenceId).run();
    } else if (kind === 'snags') {
      const status = ['Open', 'In Progress', 'Resolved'].includes(body.status) ? body.status : 'In Progress';
      const resolvedAt = status === 'Resolved' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : '';
      await env.DB.prepare(
        'UPDATE project_snags SET status = ?, resolved_at = ? WHERE id = ? AND reference_id = ?'
      ).bind(status, resolvedAt, itemId, referenceId).run();
    }
    const bundle = await fetchProjectBundle(env.DB, referenceId);
    return jsonResponse({ ok: true, ...bundle });
  } catch (error) {
    if (error instanceof HttpError) return jsonResponse({ ok: false, error: error.message }, error.status);
    console.error('Unable to update project sub-item.', error);
    return jsonResponse({ ok: false, error: 'Unable to update item.' }, 500);
  }
}

function getPortalSigningSecret(env) {
  return env.ADMIN_PASSCODE || 'firstline-portal-dev-secret-2026';
}

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

async function signPortalToken(payloadObj, secret) {
  const payloadStr = JSON.stringify(payloadObj);
  const payloadB64 = toBase64Url(new TextEncoder().encode(payloadStr));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  return payloadB64 + '.' + toBase64Url(new Uint8Array(sigBuf));
}

async function verifyPortalToken(token, secret) {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBytes = fromBase64Url(sigB64);
    const ok = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(payloadB64));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    if (!payload || (payload.exp && Date.now() > payload.exp)) return null;
    return payload;
  } catch {
    return null;
  }
}

async function requirePortalSession(request, env) {
  const token = readCookieValue(request.headers.get('cookie'), 'fl_portal_session');
  const session = await verifyPortalToken(token, getPortalSigningSecret(env));
  if (!session || !session.ref) return { error: jsonResponse({ ok: false, error: 'Portal session required.' }, 401) };
  return { session };
}

function portalCookieHeader(value, maxAgeSeconds, url) {
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return `fl_portal_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

function adminCookieHeader(value, maxAgeSeconds, url) {
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return `fl_admin_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

async function handleUnifiedLogin(request, env) {
  if (request.method !== 'POST') return methodNotAllowed('POST');
  const url = new URL(request.url);
  try {
    const body = await parseJsonBody(request);
    const identifier = readText(body, 'identifier', 120, true);
    const secret = readText(body, 'secret', 200, true);

    if (identifier.trim().toLowerCase() === 'admin') {
      if (!env.ADMIN_PASSCODE || env.ADMIN_PASSCODE.length < 16) {
        return jsonResponse({ ok: false, error: 'Admin access is not configured.' }, 503);
      }
      if (!constantTimeEqual(secret, env.ADMIN_PASSCODE)) {
        return jsonResponse({ ok: false, error: 'Invalid studio credentials.' }, 401);
      }
      const adminToken = await signPortalToken(
        { role: 'admin', exp: Date.now() + 24 * 60 * 60 * 1000 },
        env.ADMIN_PASSCODE
      );
      return jsonResponse(
        { ok: true, role: 'admin', redirect: '/admin' },
        200,
        { 'Set-Cookie': adminCookieHeader(adminToken, 86400, url) }
      );
    }

    if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);
    const refId = identifier.trim().toUpperCase();
    const project = await env.DB.prepare(
      'SELECT reference_id, client_email, portal_pin FROM projects WHERE UPPER(reference_id) = ?'
    ).bind(refId).first();

    if (!project) {
      return jsonResponse({ ok: false, error: 'Unit reference not found. Please check your FL- reference code.' }, 401);
    }

    const pinMatches = constantTimeEqual(secret.trim().toUpperCase(), String(project.portal_pin || '').toUpperCase());
    const emailMatches = project.client_email && secret.trim().toLowerCase() === String(project.client_email).trim().toLowerCase();
    if (!pinMatches && !emailMatches) {
      return jsonResponse({ ok: false, error: 'Invalid email address or portal access code.' }, 401);
    }

    const token = await signPortalToken(
      { ref: project.reference_id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
      getPortalSigningSecret(env)
    );
    const bundle = await fetchProjectBundle(env.DB, project.reference_id);
    return jsonResponse(
      { ok: true, role: 'client', redirect: '/portal', ...bundle },
      200,
      { 'Set-Cookie': portalCookieHeader(token, 604800, url) }
    );
  } catch (error) {
    if (error instanceof HttpError) return jsonResponse({ ok: false, error: error.message }, error.status);
    console.error('Unified login error.', error);
    return jsonResponse({ ok: false, error: 'Unable to sign in.' }, 500);
  }
}

async function handlePortalApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === '/api/portal/login') {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);
    try {
      const body = await parseJsonBody(request);
      const refId = readText(body, 'reference_id', 80, true).toUpperCase();
      const credential = readText(body, 'credential', 200, true);

      const project = await env.DB.prepare(
        'SELECT reference_id, client_email, portal_pin FROM projects WHERE UPPER(reference_id) = ?'
      ).bind(refId).first();

      if (!project) {
        return jsonResponse({ ok: false, error: 'Unit reference not found. Please check your FL- reference code.' }, 401);
      }

      const pinMatches = constantTimeEqual(credential.trim().toUpperCase(), String(project.portal_pin || '').toUpperCase());
      const emailMatches = project.client_email && credential.trim().toLowerCase() === String(project.client_email).trim().toLowerCase();
      if (!pinMatches && !emailMatches) {
        return jsonResponse({ ok: false, error: 'Invalid email address or portal access code.' }, 401);
      }

      const token = await signPortalToken(
        { ref: project.reference_id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
        getPortalSigningSecret(env)
      );
      const bundle = await fetchProjectBundle(env.DB, project.reference_id);
      return jsonResponse(
        { ok: true, ...bundle },
        200,
        { 'Set-Cookie': portalCookieHeader(token, 604800, url) }
      );
    } catch (error) {
      if (error instanceof HttpError) return jsonResponse({ ok: false, error: error.message }, error.status);
      console.error('Portal login error.', error);
      return jsonResponse({ ok: false, error: 'Unable to sign in.' }, 500);
    }
  }

  if (path === '/api/portal/logout') {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    return jsonResponse({ ok: true }, 200, { 'Set-Cookie': portalCookieHeader('', 0, url) });
  }

  const auth = await requirePortalSession(request, env);
  if (auth.error) return auth.error;
  const refId = auth.session.ref;

  if (path === '/api/portal/me') {
    if (request.method !== 'GET') return methodNotAllowed('GET');
    if (!env.DB) return jsonResponse({ ok: false, error: 'D1 is unavailable.' }, 503);
    const bundle = await fetchProjectBundle(env.DB, refId);
    if (!bundle) return jsonResponse({ ok: false, error: 'Project not found.' }, 404);
    return jsonResponse({ ok: true, ...bundle });
  }

  if (path === '/api/portal/upload') {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    return uploadMedia(request, env, 'portal-snags');
  }

  const varMatch = path.match(/^\/api\/portal\/variations\/([A-Za-z0-9_-]{1,80})\/approve$/);
  if (varMatch) {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    const originError = requireSameOrigin(request);
    if (originError) return originError;
    const res = await env.DB.prepare(
      "UPDATE project_variations SET status = 'approved', approved_at = CURRENT_TIMESTAMP WHERE id = ? AND reference_id = ?"
    ).bind(varMatch[1], refId).run();
    if (!res.meta || res.meta.changes === 0) {
      return jsonResponse({ ok: false, error: 'Variation order not found.' }, 404);
    }
    const bundle = await fetchProjectBundle(env.DB, refId);
    return jsonResponse({ ok: true, ...bundle });
  }

  if (path === '/api/portal/snags') {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    const originError = requireSameOrigin(request);
    if (originError) return originError;
    try {
      const body = await parseJsonBody(request);
      const locationArea = readText(body, 'location_area', 160, true);
      const description = readText(body, 'description', 2000, true);
      const photoUrl = readText(body, 'photo_url', 2048);
      const snagId = 'snag-' + crypto.randomUUID().slice(0, 8);
      await env.DB.prepare(
        "INSERT INTO project_snags (id, reference_id, location_area, description, photo_url, status, reported_by, created_at, resolved_at) VALUES (?, ?, ?, ?, ?, 'Open', 'Client', CURRENT_TIMESTAMP, '')"
      ).bind(snagId, refId, locationArea, description, photoUrl).run();
      const bundle = await fetchProjectBundle(env.DB, refId);
      return jsonResponse({ ok: true, id: snagId, ...bundle }, 201);
    } catch (error) {
      if (error instanceof HttpError) return jsonResponse({ ok: false, error: error.message }, error.status);
      console.error('Portal snag error.', error);
      return jsonResponse({ ok: false, error: 'Unable to log snag item.' }, 500);
    }
  }

  return jsonResponse({ ok: false, error: 'Portal endpoint not found.' }, 404);
}

const ADMIN_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='14' fill='%231A1918'/%3E%3Crect x='10' y='10' width='9' height='80' fill='%23C29B61'/%3E%3Crect x='10' y='10' width='64' height='9' fill='%23C29B61'/%3E%3Crect x='81' y='10' width='9' height='9' fill='%23C29B61'/%3E%3Crect x='81' y='26' width='9' height='64' fill='%23C29B61'/%3E%3Crect x='43' y='81' width='47' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='26' width='32' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='26' width='9' height='26' fill='%23C29B61'/%3E%3Crect x='10' y='43' width='48' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='58' width='9' height='32' fill='%23C29B61'/%3E%3Crect x='65' y='26' width='9' height='48' fill='%23C29B61'/%3E%3Crect x='43' y='65' width='31' height='9' fill='%23C29B61'/%3E%3C/svg%3E">
  <link rel="apple-touch-icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='14' fill='%231A1918'/%3E%3Crect x='10' y='10' width='9' height='80' fill='%23C29B61'/%3E%3Crect x='10' y='10' width='64' height='9' fill='%23C29B61'/%3E%3Crect x='81' y='10' width='9' height='9' fill='%23C29B61'/%3E%3Crect x='81' y='26' width='9' height='64' fill='%23C29B61'/%3E%3Crect x='43' y='81' width='47' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='26' width='32' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='26' width='9' height='26' fill='%23C29B61'/%3E%3Crect x='10' y='43' width='48' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='58' width='9' height='32' fill='%23C29B61'/%3E%3Crect x='65' y='26' width='9' height='48' fill='%23C29B61'/%3E%3Crect x='43' y='65' width='31' height='9' fill='%23C29B61'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
  <title>Firstline Interiors | Studio Console</title>
  <style>
    :root {
      color-scheme: light;
      --background: #fafafa;
      --card: #ffffff;
      --card-foreground: #09090b;
      --popover: #ffffff;
      --primary: #18181b;
      --primary-foreground: #fafafa;
      --secondary: #f4f4f5;
      --secondary-foreground: #18181b;
      --muted: #f4f4f5;
      --muted-foreground: #71717a;
      --accent: #f4f4f5;
      --accent-foreground: #18181b;
      --destructive: #ef4444;
      --destructive-foreground: #fafafa;
      --border: #e4e4e7;
      --input: #e4e4e7;
      --ring: #18181b;
      --radius: 0.5rem;
      --gold: #b48a46;
      --shadow-xs: 0 1px 2px 0 rgba(9, 9, 11, 0.04);
      --shadow-sm: 0 1px 3px 0 rgba(9, 9, 11, 0.08), 0 1px 2px -1px rgba(9, 9, 11, 0.04);
      --shadow-lg: 0 12px 32px -4px rgba(9, 9, 11, 0.14), 0 4px 12px -2px rgba(9, 9, 11, 0.06);
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    *, *::before, *::after { box-sizing: border-box; }

    body, button, input, select, textarea, table, dialog {
      font-family: var(--font-sans);
    }

    body {
      margin: 0;
      background: var(--background);
      color: var(--card-foreground);
      font-family: var(--font-sans);
      font-size: 14px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    .tabular-nums { font-variant-numeric: tabular-nums; }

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
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 24px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: 7px;
      background: #1A1918;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      overflow: hidden;
      border: 1px solid rgba(194, 155, 97, 0.35);
      box-shadow: var(--shadow-xs);
    }
    .brand-mark svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .brand-text {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .brand-title {
      font-size: 15px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: var(--card-foreground);
    }
    .admin-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 9px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      background: var(--muted);
      color: var(--card-foreground);
      border: 1px solid var(--border);
      letter-spacing: 0.01em;
    }
    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    /* Layout */
    .container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px 24px 64px;
    }
    .page-header {
      margin-bottom: 24px;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .page-header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--card-foreground);
    }
    .page-header p {
      margin: 4px 0 0;
      color: var(--muted-foreground);
      font-size: 14px;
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
      line-height: 1;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
      transition: background-color 0.15s, border-color 0.15s, color 0.15s, box-shadow 0.15s;
      white-space: nowrap;
    }
    .btn:focus-visible {
      outline: 2px solid var(--ring);
      outline-offset: 2px;
    }
    .btn:disabled {
      opacity: 0.55;
      pointer-events: none;
    }
    .btn-primary {
      background: var(--primary);
      color: var(--primary-foreground);
      box-shadow: var(--shadow-xs);
    }
    .btn-primary:hover { background: #27272a; }
    .btn-outline {
      background: var(--card);
      color: var(--card-foreground);
      border-color: var(--border);
      box-shadow: var(--shadow-xs);
    }
    .btn-outline:hover { background: var(--accent); }
    .btn-ghost {
      background: transparent;
      color: var(--muted-foreground);
    }
    .btn-ghost:hover {
      background: var(--accent);
      color: var(--card-foreground);
    }
    .btn-destructive-outline {
      background: var(--card);
      color: #dc2626;
      border-color: #fecaca;
    }
    .btn-destructive-outline:hover {
      background: #fef2f2;
      border-color: #fca5a5;
    }
    .btn-sm {
      height: 30px;
      padding: 0 10px;
      font-size: 12px;
      border-radius: 6px;
    }

    /* KPI Cards */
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
      font-size: 13px;
      font-weight: 500;
      color: var(--muted-foreground);
    }
    .kpi-icon {
      width: 16px;
      height: 16px;
      color: var(--muted-foreground);
    }
    .kpi-value {
      font-size: 26px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--card-foreground);
      line-height: 1.15;
    }
    .kpi-sub {
      margin-top: 4px;
      font-size: 12px;
      color: var(--muted-foreground);
    }

    /* Tabs */
    .tabs-bar {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      background: var(--muted);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      margin-bottom: 20px;
    }
    .tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 32px;
      padding: 0 14px;
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: var(--muted-foreground);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.15s, color 0.15s, box-shadow 0.15s;
    }
    .tab-btn:hover { color: var(--card-foreground); }
    .tab-btn[aria-selected="true"] {
      background: var(--card);
      color: var(--card-foreground);
      box-shadow: var(--shadow-xs);
      font-weight: 600;
    }
    .tab-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 18px;
      padding: 0 6px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      background: var(--muted);
      color: var(--muted-foreground);
    }
    .tab-btn[aria-selected="true"] .tab-count {
      background: var(--primary);
      color: var(--primary-foreground);
    }

    .panel { display: none; }
    .panel.active { display: block; }
    .panel[hidden] { display: none !important; }

    /* Cards & Toolbars */
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow-xs);
      margin-bottom: 20px;
      overflow: hidden;
    }
    .card-header {
      padding: 18px 20px;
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
    .card-desc {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--muted-foreground);
    }
    .card-body {
      padding: 20px;
    }

    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .toolbar-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* Filter Pills */
    .pill-group {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      background: var(--muted);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .pill-btn {
      height: 28px;
      padding: 0 11px;
      border: 0;
      border-radius: 5px;
      background: transparent;
      color: var(--muted-foreground);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
    }
    .pill-btn:hover { color: var(--card-foreground); }
    .pill-btn.active {
      background: var(--card);
      color: var(--card-foreground);
      box-shadow: var(--shadow-xs);
      font-weight: 600;
    }

    /* Inputs */
    .input, .select, .textarea {
      width: 100%;
      border: 1px solid var(--input);
      border-radius: var(--radius);
      background: var(--card);
      color: var(--card-foreground);
      font-family: inherit;
      font-size: 13px;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .input, .select {
      height: 36px;
      padding: 0 11px;
    }
    .textarea {
      min-height: 82px;
      padding: 9px 11px;
      resize: vertical;
      line-height: 1.5;
    }
    .input:focus, .select:focus, .textarea:focus {
      outline: none;
      border-color: var(--ring);
      box-shadow: 0 0 0 2px rgba(24, 24, 27, 0.08);
    }
    .search-wrap {
      position: relative;
      width: 260px;
      max-width: 100%;
    }
    .search-icon {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      width: 15px;
      height: 15px;
      color: var(--muted-foreground);
      pointer-events: none;
    }
    .search-wrap .input { padding-left: 32px; }
    .filter-select { width: 200px; max-width: 100%; }

    /* Form Grid */
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 16px;
    }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field.full { grid-column: 1 / -1; }
    .field label {
      font-size: 12px;
      font-weight: 500;
      color: var(--card-foreground);
    }
    .field-hint {
      font-size: 11px;
      color: var(--muted-foreground);
    }

    /* Switch */
    .switch-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-top: 6px;
    }
    .switch {
      position: relative;
      display: inline-block;
      width: 38px;
      height: 22px;
      flex-shrink: 0;
    }
    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
      position: absolute;
    }
    .switch-track {
      position: absolute;
      inset: 0;
      background: #d4d4d8;
      border-radius: 9999px;
      cursor: pointer;
      transition: background-color 0.15s;
    }
    .switch-track::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #ffffff;
      box-shadow: 0 1px 2px rgba(0,0,0,0.2);
      transition: transform 0.15s;
    }
    .switch input:checked + .switch-track { background: var(--primary); }
    .switch input:checked + .switch-track::after { transform: translateX(16px); }
    .switch input:focus-visible + .switch-track {
      outline: 2px solid var(--ring);
      outline-offset: 2px;
    }

    /* Direct Image Uploader */
    .upload-drop {
      border: 1.5px dashed #d4d4d8;
      border-radius: var(--radius);
      background: #fafafa;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      transition: border-color 0.15s, background-color 0.15s;
    }
    .upload-drop.dragging {
      border-color: var(--primary);
      background: #f4f4f5;
    }
    .upload-thumb-box {
      width: 72px;
      height: 72px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--card);
      display: grid;
      place-items: center;
      overflow: hidden;
      flex-shrink: 0;
      color: var(--muted-foreground);
    }
    .upload-thumb-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .upload-thumb-box img[hidden] { display: none; }
    .upload-controls {
      flex: 1;
      min-width: 220px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .upload-controls input[type="file"] {
      font-size: 12px;
      color: var(--muted-foreground);
    }
    .upload-controls input[type="file"]::file-selector-button {
      height: 30px;
      padding: 0 12px;
      margin-right: 10px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: var(--card);
      color: var(--card-foreground);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
    }
    .upload-controls input[type="file"]::file-selector-button:hover {
      background: var(--accent);
    }
    .upload-status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--muted-foreground);
    }
    .upload-status.error { color: #dc2626; font-weight: 500; }
    .upload-status.success { color: #15803d; font-weight: 500; }
    .spinner {
      width: 13px;
      height: 13px;
      border: 2px solid var(--border);
      border-top-color: var(--primary);
      border-radius: 9999px;
      animation: spin 0.7s linear infinite;
      display: none;
    }
    .upload-status.uploading .spinner { display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Data Tables */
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
      padding: 11px 16px;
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
      font-size: 13px;
    }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover { background: #fafafa; }

    .cell-title {
      font-weight: 600;
      color: var(--card-foreground);
      display: block;
    }
    .cell-sub {
      display: block;
      font-size: 12px;
      color: var(--muted-foreground);
      margin-top: 2px;
    }

    /* Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 500;
      line-height: 1.4;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .badge-mono {
      font-family: var(--font-mono);
      background: var(--muted);
      color: var(--card-foreground);
      border-color: var(--border);
      border-radius: 5px;
    }
    .badge-new {
      background: #eff6ff;
      color: #1d4ed8;
      border-color: #bfdbfe;
    }
    .badge-quoted {
      background: #fffbeb;
      color: #b45309;
      border-color: #fde68a;
    }
    .badge-won {
      background: #ecfdf5;
      color: #047857;
      border-color: #a7f3d0;
    }
    .badge-neutral {
      background: var(--muted);
      color: var(--muted-foreground);
      border-color: var(--border);
    }
    .badge-gold {
      background: #faf5eb;
      color: #8c6525;
      border-color: #e6d5b8;
    }

    /* Catalog Thumb */
    .sku-thumb {
      width: 44px;
      height: 44px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--muted);
      object-fit: cover;
      display: block;
    }
    .sku-thumb-empty {
      width: 44px;
      height: 44px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--muted);
      display: grid;
      place-items: center;
      color: #a1a1aa;
      font-size: 11px;
    }

    .row-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      justify-content: flex-end;
    }

    .empty-state {
      padding: 48px 24px;
      text-align: center;
      color: var(--muted-foreground);
      font-size: 13px;
    }

    /* Dialog / Modal */
    dialog.brief-dialog {
      width: min(820px, calc(100vw - 24px));
      max-height: calc(100vh - 32px);
      padding: 0;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--card);
      color: var(--card-foreground);
      box-shadow: var(--shadow-lg);
      overflow: hidden;
    }
    dialog.brief-dialog::backdrop {
      background: rgba(9, 9, 11, 0.52);
      backdrop-filter: blur(2px);
    }
    .dialog-shell {
      display: flex;
      flex-direction: column;
      max-height: calc(100vh - 32px);
    }
    .dialog-header {
      padding: 18px 22px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      background: var(--card);
    }
    .dialog-header h2 {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
      letter-spacing: -0.015em;
    }
    .dialog-header p {
      margin: 3px 0 0;
      font-size: 12px;
      color: var(--muted-foreground);
    }
    .dialog-body {
      padding: 20px 22px;
      overflow-y: auto;
      display: grid;
      gap: 18px;
    }
    .dialog-section h3 {
      margin: 0 0 8px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted-foreground);
    }
    .detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 10px;
    }
    .detail-box {
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: #fafafa;
    }
    .detail-box span.lbl {
      display: block;
      font-size: 11px;
      color: var(--muted-foreground);
      margin-bottom: 3px;
    }
    .detail-box strong, .detail-box a {
      font-size: 13px;
      font-weight: 500;
      color: var(--card-foreground);
      word-break: break-word;
      text-decoration: none;
    }
    .detail-box a:hover { text-decoration: underline; }
    .prose-box {
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: #fafafa;
      font-size: 13px;
      white-space: pre-wrap;
      line-height: 1.55;
    }
    .items-list {
      margin: 0;
      padding: 0;
      list-style: none;
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
    }
    .items-list li {
      padding: 9px 12px;
      font-size: 13px;
      border-bottom: 1px solid var(--border);
      background: var(--card);
    }
    .items-list li:last-child { border-bottom: 0; }
    .attachment-box {
      padding: 14px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: #fafafa;
      display: grid;
      gap: 12px;
    }
    .attachment-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .attachment-img {
      max-width: 100%;
      max-height: 300px;
      border-radius: 6px;
      border: 1px solid var(--border);
      object-fit: contain;
      background: #ffffff;
    }
    .brief-edit-form {
      display: grid;
      gap: 12px;
      padding: 14px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: #fafafa;
    }

    /* Toasts */
    .toast-viewport {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 100;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: min(360px, calc(100vw - 32px));
      pointer-events: none;
    }
    .toast {
      pointer-events: auto;
      background: var(--card);
      color: var(--card-foreground);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 12px 14px;
      box-shadow: var(--shadow-lg);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      animation: toast-in 0.18s ease-out;
    }
    .toast.toast-success { border-left: 3px solid #16a34a; }
    .toast.toast-error { border-left: 3px solid #dc2626; }
    .toast-title { font-size: 13px; font-weight: 600; }
    .toast-desc { font-size: 12px; color: var(--muted-foreground); margin-top: 2px; }
    .toast-close {
      border: 0;
      background: transparent;
      color: var(--muted-foreground);
      cursor: pointer;
      padding: 2px 4px;
      font-size: 14px;
      line-height: 1;
    }
    @keyframes toast-in {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 960px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .kpi-grid { grid-template-columns: 1fr; }
      .form-grid { grid-template-columns: 1fr; }
      .topbar-inner { padding: 0 16px; }
      .container { padding: 20px 16px 48px; }
      .search-wrap, .filter-select { width: 100%; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Firstline Interiors FI Monogram">
            <rect width="100" height="100" rx="8" fill="#1A1918"/>
            <rect x="10" y="10" width="9" height="80" fill="#C29B61"/>
            <rect x="10" y="10" width="64" height="9" fill="#C29B61"/>
            <rect x="81" y="10" width="9" height="9" fill="#C29B61"/>
            <rect x="81" y="26" width="9" height="64" fill="#C29B61"/>
            <rect x="43" y="81" width="47" height="9" fill="#C29B61"/>
            <rect x="26" y="26" width="32" height="9" fill="#C29B61"/>
            <rect x="26" y="26" width="9" height="26" fill="#C29B61"/>
            <rect x="10" y="43" width="48" height="9" fill="#C29B61"/>
            <rect x="26" y="58" width="9" height="32" fill="#C29B61"/>
            <rect x="65" y="26" width="9" height="48" fill="#C29B61"/>
            <rect x="43" y="65" width="31" height="9" fill="#C29B61"/>
          </svg>
        </div>
        <div class="brand-text">
          <span class="brand-title">Firstline Interiors Studio Console</span>
          <span class="admin-badge">Admin</span>
        </div>
      </div>
      <div class="topbar-actions">
        <a class="btn btn-outline btn-sm" href="/" target="_blank" rel="noopener noreferrer">View Live Site &#8599;</a>
        <button type="button" class="btn btn-primary btn-sm" id="refresh-all">Refresh Data</button>
        <button type="button" class="btn btn-outline btn-sm" id="admin-logout-btn">Sign Out</button>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="page-header">
      <div>
        <h1>Operations &amp; Catalog Workspace</h1>
        <p>Manage incoming client project briefs, BOQ rates, and R2 product imagery.</p>
      </div>
    </div>

    <section class="kpi-grid" aria-label="Key metrics">
      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">Total Inquiries</span>
          <svg class="kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
        <div class="kpi-value tabular-nums" id="kpi-total-leads">--</div>
        <div class="kpi-sub">All recorded client briefs</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">New Briefs</span>
          <svg class="kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
        </div>
        <div class="kpi-value tabular-nums" id="kpi-new-leads">--</div>
        <div class="kpi-sub">Awaiting review or quote</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">Active Catalog SKUs</span>
          <svg class="kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        </div>
        <div class="kpi-value tabular-nums" id="kpi-active-skus">--</div>
        <div class="kpi-sub">Published to client estimator</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-head">
          <span class="kpi-label">Priced BOQ Items</span>
          <svg class="kpi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
        <div class="kpi-value tabular-nums" id="kpi-priced-skus">--</div>
        <div class="kpi-sub">Items with KES unit rate &gt; 0</div>
      </div>
    </section>

    <div class="tabs-bar" role="tablist" aria-label="Studio workspace sections">
      <button type="button" class="tab-btn" role="tab" id="tab-leads" data-tab="leads" aria-selected="true" aria-controls="panel-leads">
        Leads CRM <span class="tab-count tabular-nums" id="count-leads">0</span>
      </button>
      <button type="button" class="tab-btn" role="tab" id="tab-catalog" data-tab="catalog" aria-selected="false" aria-controls="panel-catalog">
        Interior BOQ Catalog <span class="tab-count tabular-nums" id="count-catalog">0</span>
      </button>
      <button type="button" class="tab-btn" role="tab" id="tab-portals" data-tab="portals" aria-selected="false" aria-controls="panel-portals">
        Client Portals <span class="tab-count tabular-nums" id="count-portals">0</span>
      </button>
    </div>

    <!-- Leads CRM Panel -->
    <section id="panel-leads" class="panel active" role="tabpanel" aria-labelledby="tab-leads">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Client Inquiries &amp; Project Briefs</h2>
            <p class="card-desc">Filter by pipeline stage, inspect attached drawings, and record internal quoting notes.</p>
          </div>
          <div class="toolbar-group">
            <a class="btn btn-outline btn-sm" id="export-leads" href="/api/admin/leads.csv?status=All">Export CSV</a>
          </div>
        </div>
        <div class="card-body">
          <div class="toolbar">
            <div class="pill-group" id="lead-status-pills" role="group" aria-label="Filter leads by status">
              <button type="button" class="pill-btn active" data-status="All">All</button>
              <button type="button" class="pill-btn" data-status="New">New</button>
              <button type="button" class="pill-btn" data-status="Quoted">Quoted</button>
              <button type="button" class="pill-btn" data-status="Won">Won</button>
            </div>
            <div class="search-wrap">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="search" class="input" id="lead-search" placeholder="Search client, ref, or location..." aria-label="Search inquiries">
            </div>
          </div>
          <div class="table-wrap" id="lead-table">
            <div class="empty-state">Loading inquiries...</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Interior BOQ Catalog Panel -->
    <section id="panel-catalog" class="panel" role="tabpanel" aria-labelledby="tab-catalog" hidden>
      <div class="card" id="sku-editor-card">
        <div class="card-header">
          <div>
            <h2 class="card-title" id="sku-editor-title">Add Catalogue Item</h2>
            <p class="card-desc" id="sku-editor-desc">Create a new interior SKU or click Edit on any catalog row below.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="cancel-edit-sku" hidden>Cancel Edit</button>
        </div>
        <div class="card-body">
          <form id="sku-form" autocomplete="off">
            <input type="hidden" name="id" value="">
            <div class="form-grid">
              <div class="field">
                <label for="sku-code">SKU Code</label>
                <input class="input" id="sku-code" name="sku_code" required maxlength="120" placeholder="e.g. FL-GVP-01">
              </div>
              <div class="field">
                <label for="sku-category">Category</label>
                <input class="input" id="sku-category" name="category" list="category-options" required maxlength="120" placeholder="e.g. Gypsum &amp; Ceilings">
                <datalist id="category-options"></datalist>
              </div>
              <div class="field">
                <label for="sku-name">Product / BOQ Item Name</label>
                <input class="input" id="sku-name" name="name" required maxlength="240" placeholder="e.g. Acoustic Recessed Gypsum Ceiling">
              </div>
              <div class="field">
                <label for="sku-unit">Unit</label>
                <input class="input" id="sku-unit" name="unit" list="unit-options" required maxlength="40" value="item" placeholder="m², linear m, point, item">
                <datalist id="unit-options">
                  <option value="m²"></option>
                  <option value="linear m"></option>
                  <option value="point"></option>
                  <option value="item"></option>
                </datalist>
              </div>
              <div class="field">
                <label for="sku-price">Unit Price (KES)</label>
                <input class="input tabular-nums" id="sku-price" name="unit_price_kes" type="number" min="0" step="1" required value="0">
                <span class="field-hint">Enter 0 to display as Unpriced.</span>
              </div>
              <div class="field">
                <label for="sku-badge">Badge (optional)</label>
                <input class="input" id="sku-badge" name="badge" maxlength="120" placeholder="e.g. 2026 BOQ Rate">
              </div>
              <div class="field">
                <label for="sku-tags">Tags (comma-separated)</label>
                <input class="input" id="sku-tags" name="tags" maxlength="500" placeholder="acoustic, commercial, ceiling">
              </div>
              <div class="field">
                <label>Visibility</label>
                <div class="switch-row">
                  <label class="switch">
                    <input type="checkbox" id="sku-active" name="active" checked>
                    <span class="switch-track"></span>
                  </label>
                  <span style="font-size:13px;color:var(--card-foreground);">Active in public catalog</span>
                </div>
              </div>
              <div class="field full">
                <label>Product Image (Direct R2 Upload)</label>
                <div class="upload-drop" data-upload-drop>
                  <div class="upload-thumb-box">
                    <img data-upload-preview alt="Product preview" hidden>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" data-upload-placeholder><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  </div>
                  <div class="upload-controls">
                    <input data-image-file type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload product image">
                    <span class="upload-status" data-upload-status><span class="spinner" aria-hidden="true"></span><span data-upload-status-text>Drop an image here or choose a JPEG, PNG, or WebP file (max 8 MB).</span></span>
                  </div>
                </div>
              </div>
              <div class="field full">
                <label for="sku-image-url">Or paste an image URL (optional)</label>
                <input class="input" id="sku-image-url" name="image_url" maxlength="2048" placeholder="/media/catalog/... or https://...">
              </div>
              <div class="field full">
                <label for="sku-description">Description</label>
                <textarea class="textarea" id="sku-description" name="description" maxlength="3000" placeholder="Specification, material grade, finish notes..."></textarea>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;margin-top:16px;">
              <button type="submit" class="btn btn-primary" id="sku-submit-btn">Create Catalogue Item</button>
              <button type="button" class="btn btn-outline" id="sku-reset-btn">Clear Form</button>
            </div>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Catalog SKUs &amp; BOQ Rates</h2>
            <p class="card-desc">Search, filter by category, toggle visibility, or edit specifications.</p>
          </div>
        </div>
        <div class="card-body">
          <div class="toolbar">
            <div class="toolbar-group">
              <div class="search-wrap">
                <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input type="search" class="input" id="catalog-search" placeholder="Search SKU, name, or tags..." aria-label="Search catalog">
              </div>
              <select class="select filter-select" id="catalog-category-filter" aria-label="Filter catalog by category">
                <option value="All">All Categories</option>
              </select>
            </div>
            <span class="field-hint tabular-nums" id="catalog-showing-count"></span>
          </div>
          <div class="table-wrap" id="catalog-table">
            <div class="empty-state">Loading catalog...</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Client Portals Panel -->
    <section id="panel-portals" class="panel" role="tabpanel" aria-labelledby="tab-portals" hidden>
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Client Portals &amp; Unit Tracking</h2>
            <p class="card-desc">Select an active unit (or mark a lead as Won in Leads CRM) to publish updates, variations, payments, documents, and snag statuses.</p>
          </div>
          <div class="toolbar-group">
            <select class="select filter-select" id="portal-project-select" aria-label="Select client project"></select>
            <a class="btn btn-outline btn-sm" href="/portal" target="_blank" rel="noopener">Open /portal &#8599;</a>
          </div>
        </div>
        <div class="card-body">
          <div id="portal-credentials-bar" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 14px;border-radius:var(--radius);background:#f4f4f5;border:1px solid var(--border);margin-bottom:18px;">
            <div style="font-size:12.5px;">
              <strong>Client Portal Login:</strong>
              Ref <span class="badge badge-mono" id="portal-cred-ref">--</span> &middot;
              PIN <span class="badge badge-mono" id="portal-cred-pin">--</span> &middot;
              Email <span id="portal-cred-email" style="color:var(--muted-foreground);">--</span>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="copy-portal-creds-btn">Copy Credentials</button>
          </div>

          <form id="portal-project-form" autocomplete="off">
            <div class="form-grid">
              <div class="field">
                <label for="proj-unit-label">Unit / Residence Label</label>
                <input class="input" id="proj-unit-label" name="unit_label" required placeholder="e.g. Unit A-08 — Kilimani Residences">
              </div>
              <div class="field">
                <label for="proj-stage">Current Execution Stage</label>
                <select class="select" id="proj-stage" name="current_stage">
                  <option value="Brief & Site Survey">Brief &amp; Site Survey</option>
                  <option value="BOQ & Design Approval">BOQ &amp; Design Approval</option>
                  <option value="Factory Fabrication & Procurement">Factory Fabrication &amp; Procurement</option>
                  <option value="On-Site Installation">On-Site Installation</option>
                  <option value="Snagging & Handover">Snagging &amp; Handover</option>
                </select>
              </div>
              <div class="field">
                <label for="proj-handover">Target Handover Date</label>
                <input class="input" id="proj-handover" name="target_handover_date" placeholder="YYYY-MM-DD">
              </div>
              <div class="field">
                <label for="proj-lead-name">Assigned Site Lead</label>
                <input class="input" id="proj-lead-name" name="site_lead_name" placeholder="e.g. Eng. Brian Mwangi">
              </div>
              <div class="field">
                <label for="proj-lead-phone">Site Lead Phone / WhatsApp</label>
                <input class="input" id="proj-lead-phone" name="site_lead_phone" placeholder="+254 725 366 284">
              </div>
              <div class="field full">
                <label for="proj-stage-notes">Current Stage Notes (Visible to Client)</label>
                <textarea class="textarea" id="proj-stage-notes" name="stage_notes" placeholder="Summary of current site/factory progress..."></textarea>
              </div>
            </div>
            <div style="margin-top:14px;">
              <button type="submit" class="btn btn-primary" id="proj-save-btn">Save Unit Stage &amp; Details</button>
            </div>
          </form>
        </div>
      </div>

      <div class="form-grid" style="align-items:start;">
        <!-- Publish Weekly Update -->
        <div class="card">
          <div class="card-header">
            <div><h3 class="card-title">Publish Site / Factory Photo Update</h3></div>
          </div>
          <div class="card-body">
            <form id="portal-update-form" autocomplete="off">
              <div class="field"><label for="upd-title">Update Title</label><input class="input" id="upd-title" name="title" required placeholder="e.g. Kitchen Carcass Assembly"></div>
              <div class="field" style="margin-top:10px;">
                <label for="upd-cat">Category</label>
                <select class="select" id="upd-cat" name="category">
                  <option value="Workshop Joinery">Workshop Joinery</option>
                  <option value="Site First-Fix">Site First-Fix</option>
                  <option value="Installation">Installation</option>
                  <option value="Inspection">Inspection</option>
                </select>
              </div>
              <div class="field" style="margin-top:10px;">
                <label for="upd-file">Upload Photo to R2</label>
                <input type="file" id="upd-file" accept="image/jpeg,image/png,image/webp">
                <input class="input" id="upd-media-url" name="media_url" placeholder="/media/catalog/... or /assets/img/..." style="margin-top:6px;">
              </div>
              <div class="field" style="margin-top:10px;"><label for="upd-notes">Notes</label><textarea class="textarea" id="upd-notes" name="notes" placeholder="Progress notes..."></textarea></div>
              <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;">Publish Photo Update</button>
            </form>
            <div id="admin-updates-list" style="margin-top:14px;font-size:12.5px;color:var(--muted-foreground);"></div>
          </div>
        </div>

        <!-- Add Variation Order -->
        <div class="card">
          <div class="card-header">
            <div><h3 class="card-title">Add Variation Order (KES)</h3></div>
          </div>
          <div class="card-body">
            <form id="portal-variation-form" autocomplete="off">
              <div class="field"><label for="var-title">Variation Title</label><input class="input" id="var-title" name="title" required placeholder="e.g. VO-03: Acoustic Ceiling Upgrade"></div>
              <div class="field" style="margin-top:10px;"><label for="var-amount">Amount (KES)</label><input class="input tabular-nums" id="var-amount" name="amount_kes" type="number" min="0" step="1" required></div>
              <div class="field" style="margin-top:10px;"><label for="var-desc">Scope Description</label><textarea class="textarea" id="var-desc" name="description" placeholder="Details for client sign-off..."></textarea></div>
              <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;">Send Variation for Approval</button>
            </form>
            <div id="admin-variations-list" style="margin-top:14px;font-size:12.5px;"></div>
          </div>
        </div>

        <!-- Payment Milestones -->
        <div class="card">
          <div class="card-header">
            <div><h3 class="card-title">Payment Milestones &amp; Receipts</h3></div>
          </div>
          <div class="card-body">
            <form id="portal-payment-form" autocomplete="off">
              <div class="field"><label for="pay-label">Installment Label</label><input class="input" id="pay-label" name="installment_label" required placeholder="e.g. 40% Fabrication Milestone"></div>
              <div class="form-grid" style="margin-top:10px;">
                <div class="field"><label for="pay-amount">Amount (KES)</label><input class="input tabular-nums" id="pay-amount" name="amount_kes" type="number" min="0" step="1" required></div>
                <div class="field">
                  <label for="pay-status">Status</label>
                  <select class="select" id="pay-status" name="status">
                    <option value="upcoming">Upcoming</option>
                    <option value="due">Due</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>
              <div class="field" style="margin-top:10px;"><label for="pay-due">Due Date</label><input class="input" id="pay-due" name="due_date" placeholder="YYYY-MM-DD"></div>
              <div class="field" style="margin-top:10px;">
                <label for="pay-file">Receipt / Invoice PDF or Image (R2)</label>
                <input type="file" id="pay-file" accept="image/jpeg,image/png,image/webp,application/pdf">
                <input class="input" id="pay-receipt-url" name="receipt_url" placeholder="/media/..." style="margin-top:6px;">
              </div>
              <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;">Add Payment Milestone</button>
            </form>
            <div id="admin-payments-list" style="margin-top:14px;font-size:12.5px;"></div>
          </div>
        </div>

        <!-- Vault Documents & Snags -->
        <div class="card">
          <div class="card-header">
            <div><h3 class="card-title">Vault Documents &amp; Snag Tracker</h3></div>
          </div>
          <div class="card-body">
            <form id="portal-doc-form" autocomplete="off" style="padding-bottom:16px;border-bottom:1px solid var(--border);margin-bottom:16px;">
              <div class="field"><label for="doc-title">Document Title</label><input class="input" id="doc-title" name="doc_title" required placeholder="e.g. Approved Joinery Shop Drawings"></div>
              <div class="field" style="margin-top:10px;">
                <label for="doc-type">Document Type</label>
                <select class="select" id="doc-type" name="doc_type">
                  <option value="Floorplan">Floorplan</option>
                  <option value="3D Render">3D Render</option>
                  <option value="Material Spec">Material Spec</option>
                  <option value="Warranty">Warranty</option>
                  <option value="Handover Certificate">Handover Certificate</option>
                </select>
              </div>
              <div class="field" style="margin-top:10px;">
                <label for="doc-file">Upload Document to R2</label>
                <input type="file" id="doc-file" accept="image/jpeg,image/png,image/webp,application/pdf">
                <input class="input" id="doc-url" name="file_url" required placeholder="/media/..." style="margin-top:6px;">
              </div>
              <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;">Upload to Vault</button>
            </form>
            <h4 style="margin:0 0 8px;font-size:13px;font-weight:600;">Logged Snag Items</h4>
            <div id="admin-snags-list" style="font-size:12.5px;"></div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <dialog id="brief-dialog" class="brief-dialog" aria-labelledby="brief-title">
    <div class="dialog-shell" id="brief-dialog-content"></div>
  </dialog>

  <div class="toast-viewport" id="toast-container" aria-live="polite" aria-atomic="true"></div>

  <script>
    (function () {
      const LEAD_STATUSES = ['New', 'Quoted', 'Won'];
      const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

      let allLeadsCache = [];
      let visibleLeads = [];
      let currentLeadStatus = 'All';
      let catalogItems = [];
      let editingSkuId = '';
      let previousFocus = null;
      const uploadStates = new WeakMap();

      const dialog = document.getElementById('brief-dialog');
      const skuForm = document.getElementById('sku-form');

      function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
          return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });
      }

      function toast(title, description, variant) {
        const container = document.getElementById('toast-container');
        const el = document.createElement('div');
        el.className = 'toast' + (variant ? ' toast-' + variant : '');
        el.innerHTML =
          '<div><div class="toast-title">' + escapeHtml(title) + '</div>' +
          (description ? '<div class="toast-desc">' + escapeHtml(description) + '</div>' : '') +
          '</div><button type="button" class="toast-close" aria-label="Dismiss">&times;</button>';
        el.querySelector('.toast-close').addEventListener('click', function () { el.remove(); });
        container.appendChild(el);
        setTimeout(function () { if (el.parentNode) el.remove(); }, 4200);
      }

      async function api(url, options) {
        const response = await fetch(url, options || {});
        const data = await response.json().catch(function () { return {}; });
        if (!response.ok || data.ok === false) {
          throw new Error(data.error || ('Request failed (' + response.status + ')'));
        }
        return data;
      }

      function parseBriefItems(value) {
        if (Array.isArray(value)) {
          return value.map(function (item) { return String(item).trim(); }).filter(Boolean);
        }
        if (typeof value !== 'string' || !value.trim()) return [];
        const text = value.trim();
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            return parsed.map(function (item) { return String(item).trim(); }).filter(Boolean);
          }
        } catch (err) {
          // Stored as pipe-delimited string in D1.
        }
        return text.split(/\\s+\\|\\s+|\\r?\\n/).map(function (item) { return item.trim(); }).filter(Boolean);
      }

      function formatDate(value) {
        if (!value) return 'Unknown date';
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return String(value);
        return d.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' }) +
          ' ' + d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
      }

      function statusBadge(status) {
        const s = LEAD_STATUSES.indexOf(status) >= 0 ? status : 'New';
        const cls = s === 'Won' ? 'badge-won' : (s === 'Quoted' ? 'badge-quoted' : 'badge-new');
        return '<span class="badge ' + cls + '">' + s + '</span>';
      }

      function updateKpis() {
        const totalLeads = allLeadsCache.length;
        const newLeads = allLeadsCache.filter(function (l) { return (l.status || 'New') === 'New'; }).length;
        const activeSkus = catalogItems.filter(function (item) { return item.active === 1 || item.active === true; }).length;
        const pricedSkus = catalogItems.filter(function (item) { return Number(item.unit_price_kes || 0) > 0; }).length;

        document.getElementById('kpi-total-leads').textContent = String(totalLeads);
        document.getElementById('kpi-new-leads').textContent = String(newLeads);
        document.getElementById('kpi-active-skus').textContent = String(activeSkus);
        document.getElementById('kpi-priced-skus').textContent = String(pricedSkus);
        document.getElementById('count-leads').textContent = String(totalLeads);
        document.getElementById('count-catalog').textContent = String(catalogItems.length);
      }

      /* ---------------- Leads CRM ---------------- */
      function renderLeadsTable() {
        const host = document.getElementById('lead-table');
        const query = document.getElementById('lead-search').value.trim().toLowerCase();
        const filtered = visibleLeads.filter(function (lead) {
          if (!query) return true;
          const hay = [lead.ref, lead.name, lead.location, lead.email, lead.phone, lead.scope].join(' ').toLowerCase();
          return hay.indexOf(query) >= 0;
        });

        if (!filtered.length) {
          host.innerHTML = '<div class="empty-state">No inquiries match the current filter.</div>';
          return;
        }

        host.innerHTML = '<table><thead><tr>' +
          '<th>Ref</th><th>Client &amp; Contact</th><th>Location &amp; Scope</th>' +
          '<th>Attachment</th><th>Status</th><th>Submitted</th><th style="text-align:right;">Action</th>' +
          '</tr></thead><tbody>' +
          filtered.map(function (lead) {
            const itemsCount = parseBriefItems(lead.selected_brief_items).length;
            const hasAttachment = /^\\/media\\/(briefs|catalog)\\/[0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(lead.attachment_url || '');
            const ext = hasAttachment ? ((String(lead.attachment_name || '').match(/\\.([A-Za-z0-9]+)$/) || [])[1] || '').toUpperCase() : '';
            const attachBadge = hasAttachment
              ? '<span class="badge badge-gold">' + escapeHtml(ext || 'File') + '</span>'
              : '<span class="badge badge-neutral">None</span>';

            return '<tr>' +
              '<td><span class="badge badge-mono">' + escapeHtml(lead.ref) + '</span></td>' +
              '<td><span class="cell-title">' + escapeHtml(lead.name) + '</span>' +
              '<span class="cell-sub">' + escapeHtml(lead.email || 'No email') + ' &middot; ' + escapeHtml(lead.phone || 'No phone') + '</span></td>' +
              '<td><span class="cell-title">' + escapeHtml(lead.location || 'Not specified') + '</span>' +
              '<span class="cell-sub">' + escapeHtml(lead.scope || 'Scope not specified') + ' &middot; ' + itemsCount + ' item' + (itemsCount === 1 ? '' : 's') + '</span></td>' +
              '<td>' + attachBadge + '</td>' +
              '<td>' + statusBadge(lead.status) + '</td>' +
              '<td class="tabular-nums" style="color:var(--muted-foreground);white-space:nowrap;">' + escapeHtml(formatDate(lead.submitted_at)) + '</td>' +
              '<td style="text-align:right;white-space:nowrap;">' +
                (lead.status === 'Won' ? '<button type="button" class="btn btn-primary btn-sm" style="margin-right:6px;" data-manage-portal="' + escapeHtml(lead.ref) + '">Manage Client Portal</button>' : '') +
                '<button type="button" class="btn btn-outline btn-sm" data-open-brief="' + escapeHtml(lead.id) + '">View Brief</button>' +
              '</td>' +
              '</tr>';
          }).join('') +
          '</tbody></table>';
      }

      async function loadLeads() {
        document.getElementById('export-leads').href = '/api/admin/leads.csv?status=' + encodeURIComponent(currentLeadStatus);
        const host = document.getElementById('lead-table');
        host.innerHTML = '<div class="empty-state">Loading inquiries...</div>';
        try {
          const result = await api('/api/admin/leads?status=' + encodeURIComponent(currentLeadStatus));
          visibleLeads = result.inquiries || [];
          if (currentLeadStatus === 'All') {
            allLeadsCache = visibleLeads.slice();
            updateKpis();
          } else if (!allLeadsCache.length) {
            const allRes = await api('/api/admin/leads?status=All');
            allLeadsCache = allRes.inquiries || [];
            updateKpis();
          }
          renderLeadsTable();
        } catch (err) {
          host.innerHTML = '<div class="empty-state">Unable to load inquiries.</div>';
          toast('Failed to load leads', err.message, 'error');
        }
      }

      function renderBriefAttachment(lead) {
        const url = /^\\/media\\/(briefs|catalog)\\/[0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(lead.attachment_url || '')
          ? lead.attachment_url
          : '';
        if (!url) {
          return '<div class="prose-box" style="color:var(--muted-foreground);">No project attachment provided.</div>';
        }
        const name = String(lead.attachment_name || 'Project attachment');
        const ext = (name.match(/\\.([A-Za-z0-9]+)$/) || [])[1] || '';
        const isImage = /^(jpg|jpeg|png|webp)$/i.test(ext);
        const safeUrl = escapeHtml(url);
        const safeName = escapeHtml(name);
        return '<div class="attachment-box">' +
          '<div class="attachment-head">' +
          '<div><strong>' + safeName + '</strong><div class="cell-sub">' + (isImage ? 'Image attachment' : 'PDF / document attachment') + '</div></div>' +
          '<div class="toolbar-group">' +
          '<a class="btn btn-outline btn-sm" href="' + safeUrl + '" target="_blank" rel="noopener noreferrer">Open File</a>' +
          '<a class="btn btn-primary btn-sm" href="' + safeUrl + '" download="' + safeName + '">Download</a>' +
          '</div></div>' +
          (isImage ? '<a href="' + safeUrl + '" target="_blank" rel="noopener noreferrer"><img class="attachment-img" src="' + safeUrl + '" alt="' + safeName + '" loading="lazy"></a>' : '') +
          '</div>';
      }

      function openBriefDialog(lead) {
        const items = parseBriefItems(lead.selected_brief_items);
        const itemsHtml = items.length
          ? items.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('')
          : '<li style="color:var(--muted-foreground);">No brief items selected.</li>';
        const phone = String(lead.phone || '');
        const tel = phone.replace(/[^\\d+*#,;]/g, '');
        const email = String(lead.email || '');
        const safeStatus = LEAD_STATUSES.indexOf(lead.status) >= 0 ? lead.status : 'New';

        const statusOptions = LEAD_STATUSES.map(function (st) {
          return '<option value="' + st + '"' + (st === safeStatus ? ' selected' : '') + '>' + st + '</option>';
        }).join('');

        document.getElementById('brief-dialog-content').innerHTML =
          '<div class="dialog-header">' +
          '<div><h2 id="brief-title">Project Brief &middot; <span class="badge badge-mono">' + escapeHtml(lead.ref) + '</span></h2>' +
          '<p>Submitted ' + escapeHtml(formatDate(lead.submitted_at)) + '</p></div>' +
          '<div class="toolbar-group">' + statusBadge(safeStatus) +
          '<button type="button" class="btn btn-outline btn-sm" data-close-brief>Close</button></div>' +
          '</div>' +
          '<div class="dialog-body">' +
          '<div class="dialog-section"><h3>Client &amp; Site Details</h3>' +
          '<div class="detail-grid">' +
          '<div class="detail-box"><span class="lbl">Client Name</span><strong>' + escapeHtml(lead.name || '') + '</strong></div>' +
          '<div class="detail-box"><span class="lbl">Phone</span>' + (tel ? '<a href="tel:' + escapeHtml(tel) + '">' + escapeHtml(phone) + '</a>' : '<strong>Not provided</strong>') + '</div>' +
          '<div class="detail-box"><span class="lbl">Email</span>' + (email ? '<a href="mailto:' + encodeURIComponent(email) + '">' + escapeHtml(email) + '</a>' : '<strong>Not provided</strong>') + '</div>' +
          '<div class="detail-box"><span class="lbl">Project Location</span><strong>' + escapeHtml(lead.location || 'Not specified') + '</strong></div>' +
          '<div class="detail-box"><span class="lbl">Scope</span><strong>' + escapeHtml(lead.scope || 'Not specified') + '</strong></div>' +
          '</div></div>' +
          '<div class="dialog-section"><h3>BOQ / Estimator Summary</h3><div class="prose-box">' + escapeHtml(lead.estimator_summary || 'No estimator summary provided.') + '</div></div>' +
          '<div class="dialog-section"><h3>Selected Brief Items (' + items.length + ')</h3><ul class="items-list">' + itemsHtml + '</ul></div>' +
          '<div class="dialog-section"><h3>Project Notes</h3><div class="prose-box">' + escapeHtml(lead.notes || 'No additional notes.') + '</div></div>' +
          '<div class="dialog-section"><h3>Attachment</h3>' + renderBriefAttachment(lead) + '</div>' +
          '<div class="dialog-section"><h3>Manage Inquiry</h3>' +
          '<form class="brief-edit-form" data-id="' + escapeHtml(lead.id) + '">' +
          '<div class="field"><label for="brief-status">Pipeline Status</label><select class="select" id="brief-status" name="status">' + statusOptions + '</select></div>' +
          '<div class="field"><label for="brief-admin-notes">Admin Notes</label><textarea class="textarea" id="brief-admin-notes" name="admin_notes" maxlength="5000" placeholder="Internal quoting notes, site visit schedule...">' + escapeHtml(lead.admin_notes || '') + '</textarea></div>' +
          '<div><button type="submit" class="btn btn-primary">Save Changes</button></div>' +
          '</form></div>' +
          '</div>';

        dialog.showModal();
        const closeBtn = dialog.querySelector('[data-close-brief]');
        if (closeBtn) closeBtn.focus();
      }

      /* ---------------- Image Uploader (R2) ---------------- */
      function setUploadStatus(form, text, mode) {
        const statusEl = form.querySelector('[data-upload-status]');
        const textEl = form.querySelector('[data-upload-status-text]');
        if (!statusEl || !textEl) return;
        textEl.textContent = text;
        statusEl.classList.remove('error', 'success', 'uploading');
        if (mode) statusEl.classList.add(mode);
      }

      function updateImagePreview(form, url) {
        const preview = form.querySelector('[data-upload-preview]');
        const placeholder = form.querySelector('[data-upload-placeholder]');
        if (url) {
          if (preview) { preview.src = url; preview.hidden = false; }
          if (placeholder) placeholder.style.display = 'none';
        } else {
          if (preview) { preview.hidden = true; preview.removeAttribute('src'); }
          if (placeholder) placeholder.style.display = '';
        }
      }

      function uploadImage(form, file) {
        const state = { promise: null, error: null };
        uploadStates.set(form, state);
        const imageField = form.querySelector('[name="image_url"]');
        const fileInput = form.querySelector('[data-image-file]');

        if (!ALLOWED_IMAGE_TYPES.has(String(file.type || '').toLowerCase())) {
          state.error = new Error('Choose a JPEG, PNG, or WebP image.');
          setUploadStatus(form, state.error.message, 'error');
          toast('Invalid image type', state.error.message, 'error');
          return Promise.reject(state.error);
        }
        if (file.size > 8 * 1024 * 1024) {
          state.error = new Error('Images must be 8 MB or smaller.');
          setUploadStatus(form, state.error.message, 'error');
          toast('File too large', state.error.message, 'error');
          return Promise.reject(state.error);
        }
        if (file.size === 0) {
          state.error = new Error('The selected image is empty.');
          setUploadStatus(form, state.error.message, 'error');
          return Promise.reject(state.error);
        }

        const prevUrl = imageField.value;
        const localUrl = URL.createObjectURL(file);
        updateImagePreview(form, localUrl);
        if (fileInput) fileInput.disabled = true;
        setUploadStatus(form, 'Uploading image to R2...', 'uploading');

        const task = (async function () {
          try {
            const body = new FormData();
            body.append('file', file, file.name);
            const result = await api('/api/admin/upload', { method: 'POST', body: body });
            if (typeof result.url !== 'string') throw new Error('Upload did not return an image URL.');
            imageField.value = result.url;
            updateImagePreview(form, result.url);
            setUploadStatus(form, 'Uploaded to R2 (' + result.url + ')', 'success');
            toast('Image uploaded', 'Attached ' + file.name + ' to SKU form.', 'success');
          } finally {
            if (fileInput) fileInput.disabled = false;
          }
        })();

        state.promise = task;
        task.then(function () {
          state.promise = null;
          URL.revokeObjectURL(localUrl);
        }, function (err) {
          state.promise = null;
          state.error = err;
          URL.revokeObjectURL(localUrl);
          updateImagePreview(form, prevUrl);
          setUploadStatus(form, err.message, 'error');
          toast('Upload failed', err.message, 'error');
        });
        return task;
      }

      async function waitForUpload(form) {
        const state = uploadStates.get(form);
        if (!state) return;
        if (state.promise) await state.promise;
        if (state.error) throw state.error;
      }

      function bindImageUpload(form) {
        const zone = form.querySelector('[data-upload-drop]');
        const fileInput = form.querySelector('[data-image-file]');
        const imageField = form.querySelector('[name="image_url"]');
        if (!zone || !fileInput || !imageField) return;

        fileInput.addEventListener('change', function () {
          const file = fileInput.files && fileInput.files[0];
          fileInput.value = '';
          if (file) uploadImage(form, file).catch(function () {});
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
          if (file) uploadImage(form, file).catch(function () {});
        });
        imageField.addEventListener('input', function () {
          const state = uploadStates.get(form);
          if (state && !state.promise) state.error = null;
          const val = imageField.value.trim();
          updateImagePreview(form, val);
          setUploadStatus(form, val ? 'Image URL set.' : 'Drop an image here or choose a JPEG, PNG, or WebP file (max 8 MB).', '');
        });
      }

      /* ---------------- Interior BOQ Catalog ---------------- */
      function parseTagsList(json) {
        try {
          const arr = JSON.parse(json || '[]');
          return Array.isArray(arr) ? arr : [];
        } catch (err) {
          return [];
        }
      }

      function resetSkuForm() {
        editingSkuId = '';
        skuForm.reset();
        skuForm.elements.id.value = '';
        skuForm.elements.unit.value = 'item';
        skuForm.elements.unit_price_kes.value = '0';
        skuForm.elements.active.checked = true;
        uploadStates.delete(skuForm);
        updateImagePreview(skuForm, '');
        setUploadStatus(skuForm, 'Drop an image here or choose a JPEG, PNG, or WebP file (max 8 MB).', '');
        document.getElementById('sku-editor-title').textContent = 'Add Catalogue Item';
        document.getElementById('sku-editor-desc').textContent = 'Create a new interior SKU or click Edit on any catalog row below.';
        document.getElementById('sku-submit-btn').textContent = 'Create Catalogue Item';
        document.getElementById('cancel-edit-sku').hidden = true;
      }

      function populateSkuForm(item) {
        editingSkuId = String(item.id);
        skuForm.elements.id.value = editingSkuId;
        skuForm.elements.sku_code.value = item.sku_code || '';
        skuForm.elements.category.value = item.category || '';
        skuForm.elements.name.value = item.name || '';
        skuForm.elements.unit.value = item.unit || 'item';
        skuForm.elements.unit_price_kes.value = String(Number(item.unit_price_kes || 0));
        skuForm.elements.badge.value = item.badge || '';
        skuForm.elements.tags.value = parseTagsList(item.tags_json).join(', ');
        skuForm.elements.active.checked = Boolean(item.active === 1 || item.active === true);
        skuForm.elements.image_url.value = item.image_url || '';
        skuForm.elements.description.value = item.description || '';
        uploadStates.delete(skuForm);
        updateImagePreview(skuForm, item.image_url || '');
        setUploadStatus(skuForm, item.image_url ? 'Current image attached.' : 'Drop an image here or choose a JPEG, PNG, or WebP file (max 8 MB).', '');
        document.getElementById('sku-editor-title').textContent = 'Edit Catalogue Item · ' + (item.sku_code || '');
        document.getElementById('sku-editor-desc').textContent = 'Update specifications, pricing, or product imagery and save changes.';
        document.getElementById('sku-submit-btn').textContent = 'Save Changes';
        document.getElementById('cancel-edit-sku').hidden = false;
        document.getElementById('sku-editor-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      function buildSkuPayload(form) {
        const tags = (form.elements.tags.value || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        return {
          sku_code: form.elements.sku_code.value.trim(),
          category: form.elements.category.value.trim(),
          name: form.elements.name.value.trim(),
          unit: form.elements.unit.value.trim(),
          unit_price_kes: Number(form.elements.unit_price_kes.value || 0),
          badge: form.elements.badge.value.trim(),
          tags_json: JSON.stringify(tags),
          active: form.elements.active.checked ? 1 : 0,
          image_url: form.elements.image_url.value.trim(),
          description: form.elements.description.value.trim()
        };
      }

      function populateCategoryFilters() {
        const categories = Array.from(new Set(catalogItems.map(function (i) { return i.category; }).filter(Boolean))).sort();
        const select = document.getElementById('catalog-category-filter');
        const current = select.value || 'All';
        select.innerHTML = '<option value="All">All Categories (' + categories.length + ')</option>' +
          categories.map(function (cat) {
            return '<option value="' + escapeHtml(cat) + '"' + (cat === current ? ' selected' : '') + '>' + escapeHtml(cat) + '</option>';
          }).join('');

        const datalist = document.getElementById('category-options');
        datalist.innerHTML = categories.map(function (cat) {
          return '<option value="' + escapeHtml(cat) + '"></option>';
        }).join('');
      }

      function renderCatalogTable() {
        const host = document.getElementById('catalog-table');
        const query = document.getElementById('catalog-search').value.trim().toLowerCase();
        const catFilter = document.getElementById('catalog-category-filter').value;

        const filtered = catalogItems.filter(function (item) {
          if (catFilter !== 'All' && item.category !== catFilter) return false;
          if (!query) return true;
          const tags = parseTagsList(item.tags_json).join(' ');
          const hay = [item.sku_code, item.name, item.category, item.badge, tags].join(' ').toLowerCase();
          return hay.indexOf(query) >= 0;
        });

        document.getElementById('catalog-showing-count').textContent =
          'Showing ' + filtered.length + ' of ' + catalogItems.length + ' items';

        if (!filtered.length) {
          host.innerHTML = '<div class="empty-state">No catalog items match your search.</div>';
          return;
        }

        host.innerHTML = '<table><thead><tr>' +
          '<th>Image</th><th>SKU</th><th>Item &amp; Category</th><th>Unit &amp; Rate</th>' +
          '<th>Status</th><th style="text-align:right;">Actions</th>' +
          '</tr></thead><tbody>' +
          filtered.map(function (item) {
            const price = Number(item.unit_price_kes || 0);
            const rateHtml = price > 0
              ? '<span class="cell-title tabular-nums">KES ' + price.toLocaleString('en-KE') + '</span><span class="cell-sub">per ' + escapeHtml(item.unit) + '</span>'
              : '<span class="badge badge-quoted">Unpriced</span><span class="cell-sub">per ' + escapeHtml(item.unit) + '</span>';
            const isActive = Boolean(item.active === 1 || item.active === true);
            const thumb = item.image_url
              ? '<img class="sku-thumb" src="' + escapeHtml(item.image_url) + '" alt="' + escapeHtml(item.name) + '" loading="lazy">'
              : '<div class="sku-thumb-empty">No img</div>';

            return '<tr>' +
              '<td>' + thumb + '</td>' +
              '<td><span class="badge badge-mono">' + escapeHtml(item.sku_code) + '</span></td>' +
              '<td><span class="cell-title">' + escapeHtml(item.name) + (item.badge ? ' <span class="badge badge-gold">' + escapeHtml(item.badge) + '</span>' : '') + '</span>' +
              '<span class="cell-sub">' + escapeHtml(item.category) + '</span></td>' +
              '<td>' + rateHtml + '</td>' +
              '<td><button type="button" class="badge ' + (isActive ? 'badge-won' : 'badge-neutral') + '" style="cursor:pointer;" data-toggle-active="' + escapeHtml(item.id) + '" title="Click to toggle active status">' + (isActive ? 'Active' : 'Inactive') + '</button></td>' +
              '<td><div class="row-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-sku="' + escapeHtml(item.id) + '">Edit</button>' +
              '<button type="button" class="btn btn-destructive-outline btn-sm" data-delete-sku="' + escapeHtml(item.id) + '">Delete</button>' +
              '</div></td>' +
              '</tr>';
          }).join('') +
          '</tbody></table>';
      }

      async function loadCatalog() {
        const host = document.getElementById('catalog-table');
        host.innerHTML = '<div class="empty-state">Loading catalog...</div>';
        try {
          const result = await api('/api/admin/catalog');
          catalogItems = result.catalog || [];
          updateKpis();
          populateCategoryFilters();
          renderCatalogTable();
        } catch (err) {
          host.innerHTML = '<div class="empty-state">Unable to load catalog.</div>';
          toast('Failed to load catalog', err.message, 'error');
        }
      }

      /* ---------------- Event Wiring ---------------- */
      document.querySelector('[role="tablist"]').addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-tab]');
        if (!btn) return;
        const targetPanel = document.getElementById('panel-' + btn.dataset.tab);
        if (!targetPanel) return;

        document.querySelectorAll('[role="tab"]').forEach(function (tab) {
          const active = tab === btn;
          tab.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.panel').forEach(function (panel) {
          const active = panel === targetPanel;
          panel.classList.toggle('active', active);
          panel.hidden = !active;
        });
      });

      document.getElementById('refresh-all').addEventListener('click', function () {
        document.getElementById('admin-logout-btn').addEventListener('click', async function () {
        await fetch('/api/admin/logout', { method: 'POST' });
        window.location.href = '/portal';
      });

      loadLeads();
        loadCatalog();
        loadPortals();
        toast('Refreshing data', 'Fetching latest inquiries, catalog SKUs, and client portals.');
      });

      document.getElementById('lead-status-pills').addEventListener('click', function (e) {
        const pill = e.target.closest('button[data-status]');
        if (!pill) return;
        currentLeadStatus = pill.dataset.status;
        document.querySelectorAll('#lead-status-pills .pill-btn').forEach(function (b) {
          b.classList.toggle('active', b === pill);
        });
        document.getElementById('admin-logout-btn').addEventListener('click', async function () {
        await fetch('/api/admin/logout', { method: 'POST' });
        window.location.href = '/portal';
      });

      loadLeads();
      });

      document.getElementById('lead-search').addEventListener('input', renderLeadsTable);
      document.getElementById('catalog-search').addEventListener('input', renderCatalogTable);
      document.getElementById('catalog-category-filter').addEventListener('change', renderCatalogTable);

      document.getElementById('lead-table').addEventListener('click', function (e) {
        const trigger = e.target.closest('[data-open-brief]');
        if (!trigger) return;
        const lead = visibleLeads.find(function (l) { return String(l.id) === trigger.dataset.openBrief; });
        if (!lead) return;
        previousFocus = trigger;
        openBriefDialog(lead);
      });

      dialog.addEventListener('click', function (e) {
        if (e.target === dialog || e.target.closest('[data-close-brief]')) {
          dialog.close();
        }
      });

      dialog.addEventListener('close', function () {
        if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
        previousFocus = null;
      });

      dialog.addEventListener('submit', async function (e) {
        const form = e.target.closest('.brief-edit-form');
        if (!form) return;
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
          await api('/api/admin/leads/' + encodeURIComponent(form.dataset.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              status: form.elements.status.value,
              admin_notes: form.elements.admin_notes.value
            })
          });
          toast('Inquiry updated', 'Status and admin notes saved.', 'success');
          dialog.close();
          if (currentLeadStatus !== 'All') {
            allLeadsCache = [];
          }
          await loadLeads();
          await loadPortals();
        } catch (err) {
          toast('Update failed', err.message, 'error');
          btn.disabled = false;
        }
      });

      bindImageUpload(skuForm);
      document.getElementById('cancel-edit-sku').addEventListener('click', resetSkuForm);
      document.getElementById('sku-reset-btn').addEventListener('click', resetSkuForm);

      skuForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const btn = document.getElementById('sku-submit-btn');
        btn.disabled = true;
        try {
          await waitForUpload(skuForm);
          const payload = buildSkuPayload(skuForm);
          if (editingSkuId) {
            await api('/api/admin/catalog/' + encodeURIComponent(editingSkuId), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            toast('Catalogue item saved', payload.sku_code + ' updated.', 'success');
          } else {
            await api('/api/admin/catalog', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            toast('Catalogue item created', payload.sku_code + ' added to catalog.', 'success');
          }
          resetSkuForm();
          await loadCatalog();
        } catch (err) {
          toast('Save failed', err.message, 'error');
        } finally {
          btn.disabled = false;
        }
      });

      document.getElementById('catalog-table').addEventListener('click', async function (e) {
        const editBtn = e.target.closest('[data-edit-sku]');
        if (editBtn) {
          const item = catalogItems.find(function (i) { return String(i.id) === editBtn.dataset.editSku; });
          if (item) populateSkuForm(item);
          return;
        }

        const toggleBtn = e.target.closest('[data-toggle-active]');
        if (toggleBtn) {
          const item = catalogItems.find(function (i) { return String(i.id) === toggleBtn.dataset.toggleActive; });
          if (!item) return;
          const nextActive = (item.active === 1 || item.active === true) ? 0 : 1;
          toggleBtn.disabled = true;
          try {
            await api('/api/admin/catalog/' + encodeURIComponent(item.id), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ active: nextActive })
            });
            toast('Visibility updated', item.sku_code + ' is now ' + (nextActive ? 'Active' : 'Inactive') + '.', 'success');
            await loadCatalog();
          } catch (err) {
            toast('Toggle failed', err.message, 'error');
            toggleBtn.disabled = false;
          }
          return;
        }

        const delBtn = e.target.closest('[data-delete-sku]');
        if (delBtn) {
          const item = catalogItems.find(function (i) { return String(i.id) === delBtn.dataset.deleteSku; });
          if (!item) return;
          if (!window.confirm('Delete "' + item.name + '" (' + item.sku_code + ')? This cannot be undone.')) return;
          delBtn.disabled = true;
          try {
            await api('/api/admin/catalog/' + encodeURIComponent(item.id), { method: 'DELETE' });
            if (editingSkuId === String(item.id)) resetSkuForm();
            toast('Catalogue item deleted', item.sku_code + ' removed.', 'success');
            await loadCatalog();
          } catch (err) {
            toast('Delete failed', err.message, 'error');
            delBtn.disabled = false;
          }
        }
      });

      let portalProjects = [];
      let activePortalRef = '';

      async function adminUploadFile(file) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api('/api/admin/upload', { method: 'POST', body: fd });
        return res.url;
      }

      async function loadPortals(preferredRef) {
        try {
          const res = await api('/api/admin/projects');
          portalProjects = res.projects || [];
          document.getElementById('count-portals').textContent = String(portalProjects.length);
          const sel = document.getElementById('portal-project-select');
          sel.innerHTML = portalProjects.map(function (p) {
            return '<option value="' + escapeHtml(p.reference_id) + '">' + escapeHtml(p.reference_id + ' — ' + (p.unit_label || p.client_name)) + '</option>';
          }).join('');
          const targetRef = preferredRef && portalProjects.some(function (p) { return p.reference_id === preferredRef; })
            ? preferredRef
            : (activePortalRef && portalProjects.some(function (p) { return p.reference_id === activePortalRef; })
              ? activePortalRef
              : (portalProjects[0] && portalProjects[0].reference_id || ''));
          if (targetRef) {
            sel.value = targetRef;
            await loadProjectDetail(targetRef);
          }
        } catch (err) {
          toast('Unable to load portals', err.message, 'error');
        }
      }

      function renderProjectDetail(bundle) {
        const p = bundle.project || {};
        activePortalRef = p.reference_id || '';
        document.getElementById('portal-cred-ref').textContent = p.reference_id || '--';
        document.getElementById('portal-cred-pin').textContent = p.portal_pin || '--';
        document.getElementById('portal-cred-email').textContent = p.client_email || '--';
        document.getElementById('proj-unit-label').value = p.unit_label || '';
        document.getElementById('proj-stage').value = p.current_stage || 'Brief & Site Survey';
        document.getElementById('proj-handover').value = p.target_handover_date || '';
        document.getElementById('proj-lead-name').value = p.site_lead_name || '';
        document.getElementById('proj-lead-phone').value = p.site_lead_phone || '';
        document.getElementById('proj-stage-notes').value = p.stage_notes || '';

        document.getElementById('admin-updates-list').innerHTML = (bundle.updates || []).slice(0, 4).map(function (u) {
          return '<div style="padding:6px 0;border-bottom:1px solid var(--border);"><strong>' + escapeHtml(u.title) + '</strong> (' + escapeHtml(u.category) + ')</div>';
        }).join('') || 'No updates yet.';

        document.getElementById('admin-variations-list').innerHTML = (bundle.variations || []).map(function (v) {
          return '<div style="padding:6px 0;border-bottom:1px solid var(--border);"><strong>' + escapeHtml(v.title) + '</strong> &middot; KES ' + Number(v.amount_kes || 0).toLocaleString('en-KE') + ' &middot; <span class="badge badge-neutral">' + escapeHtml(v.status) + '</span></div>';
        }).join('') || 'No variations yet.';

        document.getElementById('admin-payments-list').innerHTML = (bundle.payments || []).map(function (pay) {
          return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--border);">' +
            '<span><strong>' + escapeHtml(pay.installment_label) + '</strong> &middot; KES ' + Number(pay.amount_kes || 0).toLocaleString('en-KE') + ' (' + escapeHtml(pay.status) + ')</span>' +
            (pay.status !== 'paid' ? '<button type="button" class="btn btn-outline btn-sm" data-mark-paid="' + escapeHtml(pay.id) + '">Mark Paid</button>' : '') +
            '</div>';
        }).join('') || 'No payment milestones yet.';

        document.getElementById('admin-snags-list').innerHTML = (bundle.snags || []).map(function (s) {
          return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border);">' +
            '<div><strong>' + escapeHtml(s.location_area) + '</strong><div style="color:var(--muted-foreground);">' + escapeHtml(s.description) + '</div></div>' +
            '<select class="select" style="width:130px;height:30px;font-size:12px;" data-snag-status="' + escapeHtml(s.id) + '">' +
              '<option value="Open"' + (s.status === 'Open' ? ' selected' : '') + '>Open</option>' +
              '<option value="In Progress"' + (s.status === 'In Progress' ? ' selected' : '') + '>In Progress</option>' +
              '<option value="Resolved"' + (s.status === 'Resolved' ? ' selected' : '') + '>Resolved</option>' +
            '</select>' +
            '</div>';
        }).join('') || 'No snags logged.';
      }

      async function loadProjectDetail(refId) {
        if (!refId) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(refId));
          renderProjectDetail(bundle);
        } catch (err) {
          toast('Unable to load project', err.message, 'error');
        }
      }

      function switchAdminTab(tabName) {
        document.querySelectorAll('[role="tab"]').forEach(function (t) {
          t.setAttribute('aria-selected', t.dataset.tab === tabName ? 'true' : 'false');
        });
        document.querySelectorAll('.panel').forEach(function (panel) {
          const active = panel.id === 'panel-' + tabName;
          panel.classList.toggle('active', active);
          panel.hidden = !active;
        });
      }

      document.getElementById('lead-table').addEventListener('click', function (e) {
        const portalBtn = e.target.closest('[data-manage-portal]');
        if (portalBtn) {
          switchAdminTab('portals');
          loadPortals(portalBtn.dataset.managePortal);
        }
      });

      document.getElementById('portal-project-select').addEventListener('change', function () {
        loadProjectDetail(this.value);
      });

      document.getElementById('copy-portal-creds-btn').addEventListener('click', function () {
        const ref = document.getElementById('portal-cred-ref').textContent;
        const pin = document.getElementById('portal-cred-pin').textContent;
        if (navigator.clipboard) {
          navigator.clipboard.writeText('Portal: https://' + window.location.host + '/portal | Ref: ' + ref + ' | PIN: ' + pin);
          toast('Portal credentials copied', ref + ' / ' + pin, 'success');
        }
      });

      document.getElementById('portal-project-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!activePortalRef) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(activePortalRef), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              unit_label: document.getElementById('proj-unit-label').value.trim(),
              current_stage: document.getElementById('proj-stage').value,
              target_handover_date: document.getElementById('proj-handover').value.trim(),
              site_lead_name: document.getElementById('proj-lead-name').value.trim(),
              site_lead_phone: document.getElementById('proj-lead-phone').value.trim(),
              stage_notes: document.getElementById('proj-stage-notes').value.trim()
            })
          });
          renderProjectDetail(bundle);
          toast('Project updated', activePortalRef + ' saved.', 'success');
        } catch (err) {
          toast('Save failed', err.message, 'error');
        }
      });

      [
        ['upd-file', 'upd-media-url'],
        ['pay-file', 'pay-receipt-url'],
        ['doc-file', 'doc-url']
      ].forEach(function (pair) {
        document.getElementById(pair[0]).addEventListener('change', async function () {
          const f = this.files && this.files[0];
          if (!f) return;
          try {
            const url = await adminUploadFile(f);
            document.getElementById(pair[1]).value = url;
            toast('File uploaded to R2', f.name, 'success');
          } catch (err) {
            toast('Upload failed', err.message, 'error');
          }
        });
      });

      document.getElementById('portal-update-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!activePortalRef) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(activePortalRef) + '/updates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: document.getElementById('upd-title').value.trim(),
              category: document.getElementById('upd-cat').value,
              media_url: document.getElementById('upd-media-url').value.trim(),
              notes: document.getElementById('upd-notes').value.trim()
            })
          });
          this.reset();
          renderProjectDetail(bundle);
          toast('Update published', 'Visible in client portal feed.', 'success');
        } catch (err) {
          toast('Publish failed', err.message, 'error');
        }
      });

      document.getElementById('portal-variation-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!activePortalRef) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(activePortalRef) + '/variations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: document.getElementById('var-title').value.trim(),
              amount_kes: Number(document.getElementById('var-amount').value || 0),
              description: document.getElementById('var-desc').value.trim()
            })
          });
          this.reset();
          renderProjectDetail(bundle);
          toast('Variation added', 'Sent for client approval.', 'success');
        } catch (err) {
          toast('Variation failed', err.message, 'error');
        }
      });

      document.getElementById('portal-payment-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!activePortalRef) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(activePortalRef) + '/payments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              installment_label: document.getElementById('pay-label').value.trim(),
              amount_kes: Number(document.getElementById('pay-amount').value || 0),
              status: document.getElementById('pay-status').value,
              due_date: document.getElementById('pay-due').value.trim(),
              receipt_url: document.getElementById('pay-receipt-url').value.trim()
            })
          });
          this.reset();
          renderProjectDetail(bundle);
          toast('Payment milestone added', 'Updated client statement.', 'success');
        } catch (err) {
          toast('Payment failed', err.message, 'error');
        }
      });

      document.getElementById('portal-doc-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!activePortalRef) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(activePortalRef) + '/documents', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              doc_title: document.getElementById('doc-title').value.trim(),
              doc_type: document.getElementById('doc-type').value,
              file_url: document.getElementById('doc-url').value.trim()
            })
          });
          this.reset();
          renderProjectDetail(bundle);
          toast('Document uploaded', 'Added to client vault.', 'success');
        } catch (err) {
          toast('Upload failed', err.message, 'error');
        }
      });

      document.getElementById('admin-payments-list').addEventListener('click', async function (e) {
        const btn = e.target.closest('[data-mark-paid]');
        if (!btn || !activePortalRef) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(activePortalRef) + '/payments/' + encodeURIComponent(btn.dataset.markPaid), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'paid' })
          });
          renderProjectDetail(bundle);
          toast('Payment marked paid', 'Client statement updated.', 'success');
        } catch (err) {
          toast('Update failed', err.message, 'error');
        }
      });

      document.getElementById('admin-snags-list').addEventListener('change', async function (e) {
        const sel = e.target.closest('[data-snag-status]');
        if (!sel || !activePortalRef) return;
        try {
          const bundle = await api('/api/admin/projects/' + encodeURIComponent(activePortalRef) + '/snags/' + encodeURIComponent(sel.dataset.snagStatus), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: sel.value })
          });
          renderProjectDetail(bundle);
          toast('Snag updated', 'Status set to ' + sel.value, 'success');
        } catch (err) {
          toast('Update failed', err.message, 'error');
        }
      });

      document.getElementById('admin-logout-btn').addEventListener('click', async function () {
        await fetch('/api/admin/logout', { method: 'POST' });
        window.location.href = '/portal';
      });

      loadLeads();
      loadCatalog();
      loadPortals();
    })();
  </script>
</body>
</html>`;

const PORTAL_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='14' fill='%231A1918'/%3E%3Crect x='10' y='10' width='9' height='80' fill='%23C29B61'/%3E%3Crect x='10' y='10' width='64' height='9' fill='%23C29B61'/%3E%3Crect x='81' y='10' width='9' height='9' fill='%23C29B61'/%3E%3Crect x='81' y='26' width='9' height='64' fill='%23C29B61'/%3E%3Crect x='43' y='81' width='47' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='26' width='32' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='26' width='9' height='26' fill='%23C29B61'/%3E%3Crect x='10' y='43' width='48' height='9' fill='%23C29B61'/%3E%3Crect x='26' y='58' width='9' height='32' fill='%23C29B61'/%3E%3Crect x='65' y='26' width='9' height='48' fill='%23C29B61'/%3E%3Crect x='43' y='65' width='31' height='9' fill='%23C29B61'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
  <title>Track My Unit — Client Portal | Firstline Interiors</title>
  <style>
    :root {
      color-scheme: light;
      --background: #fafafa;
      --card: #ffffff;
      --card-foreground: #18181b;
      --forest: #1F3A2E;
      --forest-soft: #2C3A2F;
      --stone: #f4f4f5;
      --muted: #f4f4f5;
      --muted-foreground: #71717a;
      --border: #e4e4e7;
      --input: #e4e4e7;
      --gold: #b48a46;
      --amber: #9a6b32;
      --amber-bg: #fef7ec;
      --amber-border: #ead2aa;
      --forest-bg: #eef3f0;
      --forest-border: #c9d8cf;
      --terracotta: #a65a3e;
      --radius: 0.5rem;
      --shadow-xs: 0 1px 2px 0 rgba(9, 9, 11, 0.04);
      --shadow-sm: 0 1px 3px 0 rgba(9, 9, 11, 0.08), 0 1px 2px -1px rgba(9, 9, 11, 0.04);
      --shadow-lg: 0 12px 32px -4px rgba(9, 9, 11, 0.12), 0 4px 12px -2px rgba(9, 9, 11, 0.06);
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    *, *::before, *::after { box-sizing: border-box; }
    body, button, input, select, textarea, dialog { font-family: var(--font-sans); }
    body {
      margin: 0;
      background: var(--background);
      color: var(--card-foreground);
      font-size: 14px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .tabular-nums { font-variant-numeric: tabular-nums; }

    /* Topbar */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 0 24px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: inherit; }
    .brand-mark { width: 34px; height: 34px; border-radius: 8px; overflow: hidden; border: 1px solid var(--border); flex-shrink: 0; }
    .brand-mark svg { width: 100%; height: 100%; display: block; }
    .brand-title { font-weight: 600; font-size: 14px; letter-spacing: -0.01em; display: block; }
    .portal-badge {
      display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 9999px;
      background: var(--forest-bg); border: 1px solid var(--forest-border); color: var(--forest);
      font-size: 11px; font-weight: 600; letter-spacing: 0.02em;
    }
    .topbar-actions { display: flex; align-items: center; gap: 10px; }

    /* Buttons */
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      height: 36px; padding: 0 14px; border-radius: var(--radius);
      border: 1px solid transparent; font-size: 13px; font-weight: 500;
      cursor: pointer; text-decoration: none; white-space: nowrap; transition: all 0.15s;
    }
    .btn-sm { height: 32px; padding: 0 11px; font-size: 12px; }
    .btn-primary { background: var(--forest); color: #ffffff; }
    .btn-primary:hover { background: var(--forest-soft); }
    .btn-outline { background: var(--card); border-color: var(--border); color: var(--card-foreground); box-shadow: var(--shadow-xs); }
    .btn-outline:hover { background: var(--stone); }
    .btn-amber { background: var(--amber-bg); border-color: var(--amber-border); color: var(--amber); }
    .btn-amber:hover { background: #faeed9; }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }

    /* Layout */
    .container { max-width: 1240px; margin: 0 auto; padding: 28px 24px 64px; }
    .login-shell {
      max-width: 460px;
      margin: 48px auto;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: calc(var(--radius) + 4px);
      box-shadow: var(--shadow-lg);
      padding: 28px;
    }
    .login-shell h1 { margin: 0 0 6px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em; }
    .login-shell p { margin: 0 0 20px; font-size: 13px; color: var(--muted-foreground); }

    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .field label { font-size: 12px; font-weight: 500; color: var(--card-foreground); }
    .input, .select, .textarea {
      width: 100%; border: 1px solid var(--input); border-radius: var(--radius);
      background: var(--card); color: var(--card-foreground); font-size: 13px;
    }
    .input, .select { height: 38px; padding: 0 12px; }
    .textarea { min-height: 84px; padding: 10px 12px; resize: vertical; }
    .input:focus, .select:focus, .textarea:focus {
      outline: none; border-color: var(--forest); box-shadow: 0 0 0 2px rgba(31, 58, 46, 0.12);
    }

    .error-banner {
      padding: 10px 12px; border-radius: var(--radius);
      background: var(--amber-bg); border: 1px solid var(--amber-border); color: var(--amber);
      font-size: 12.5px; margin-bottom: 14px;
    }

    /* Dashboard Header & KPI */
    .unit-header {
      display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
      flex-wrap: wrap; margin-bottom: 22px;
    }
    .unit-header h1 { margin: 4px 0 4px; font-size: 22px; font-weight: 600; letter-spacing: -0.02em; }
    .unit-meta { font-size: 13px; color: var(--muted-foreground); }
    .mono { font-family: var(--font-mono); font-size: 12px; }

    .card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: calc(var(--radius) + 2px); box-shadow: var(--shadow-xs);
      margin-bottom: 20px; overflow: hidden;
    }
    .card-header {
      padding: 18px 22px 14px; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    }
    .card-title { margin: 0; font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
    .card-desc { margin: 2px 0 0; font-size: 12.5px; color: var(--muted-foreground); }
    .card-body { padding: 18px 22px 22px; }

    .kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 18px; }
    .kpi-card {
      background: var(--stone); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 14px 16px;
    }
    .kpi-label { font-size: 11.5px; font-weight: 500; color: var(--muted-foreground); text-transform: uppercase; letter-spacing: 0.04em; }
    .kpi-value { font-size: 20px; font-weight: 700; margin-top: 4px; color: var(--forest); }

    /* Badges */
    .badge {
      display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 9999px;
      font-size: 11px; font-weight: 600; border: 1px solid var(--border);
      background: var(--stone); color: var(--card-foreground); white-space: nowrap;
    }
    .badge-forest { background: var(--forest-bg); border-color: var(--forest-border); color: var(--forest); }
    .badge-amber { background: var(--amber-bg); border-color: var(--amber-border); color: var(--amber); }
    .badge-muted { background: var(--stone); border-color: var(--border); color: var(--muted-foreground); }

    /* Stepper */
    .stepper { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin-bottom: 18px; }
    .step-box {
      border: 1px solid var(--border); border-radius: var(--radius); padding: 14px;
      background: var(--card); display: flex; flex-direction: column; gap: 6px;
    }
    .step-box.completed { border-color: var(--forest-border); background: var(--forest-bg); }
    .step-box.in_progress { border-color: var(--gold); background: var(--amber-bg); }
    .step-num { font-size: 11px; font-weight: 600; color: var(--muted-foreground); text-transform: uppercase; letter-spacing: 0.05em; }
    .step-title { font-size: 13px; font-weight: 600; color: var(--card-foreground); }
    .step-date { font-size: 11.5px; color: var(--muted-foreground); }
    .step-summary { font-size: 12px; color: var(--muted-foreground); margin-top: 2px; }

    .site-lead-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      padding: 14px 16px; border-radius: var(--radius); background: var(--stone); border: 1px solid var(--border);
    }

    /* Tables */
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 11px 12px; text-align: left; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { font-size: 11.5px; font-weight: 600; color: var(--muted-foreground); text-transform: uppercase; letter-spacing: 0.04em; background: #fafafa; }
    tr:last-child td { border-bottom: 0; }

    /* Feed & Vault Grids */
    .pill-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .pill-btn {
      height: 30px; padding: 0 12px; border-radius: 9999px; border: 1px solid var(--border);
      background: var(--card); color: var(--muted-foreground); font-size: 12px; font-weight: 500; cursor: pointer;
    }
    .pill-btn.active { background: var(--forest); border-color: var(--forest); color: #ffffff; }

    .feed-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .feed-card {
      border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden;
      background: var(--card); display: flex; flex-direction: column;
    }
    .feed-img { width: 100%; height: 185px; object-fit: cover; background: var(--stone); display: block; }
    .feed-body { padding: 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .feed-title { font-size: 14px; font-weight: 600; margin: 0; }
    .feed-notes { font-size: 12.5px; color: var(--muted-foreground); margin: 0; }

    .vault-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .vault-card {
      border: 1px solid var(--border); border-radius: var(--radius); padding: 14px;
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px; background: var(--card);
    }

    dialog.snag-dialog {
      border: 1px solid var(--border); border-radius: calc(var(--radius) + 4px);
      padding: 0; width: min(500px, 94vw); box-shadow: var(--shadow-lg);
    }
    dialog.snag-dialog::backdrop { background: rgba(24, 24, 27, 0.45); backdrop-filter: blur(2px); }

    .toast-viewport { position: fixed; bottom: 20px; right: 20px; z-index: 80; display: grid; gap: 8px; }
    .toast {
      background: var(--forest); color: #ffffff; padding: 11px 16px; border-radius: var(--radius);
      font-size: 13px; box-shadow: var(--shadow-lg);
    }

    @media (max-width: 960px) {
      .stepper { grid-template-columns: 1fr 1fr; }
      .feed-grid, .vault-grid, .kpi-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .stepper { grid-template-columns: 1fr; }
      .container { padding: 20px 16px 48px; }
      .topbar-inner { padding: 0 16px; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="/">
        <div class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <rect width="100" height="100" rx="8" fill="#1A1918"/>
            <rect x="10" y="10" width="9" height="80" fill="#C29B61"/>
            <rect x="10" y="10" width="64" height="9" fill="#C29B61"/>
            <rect x="81" y="10" width="9" height="9" fill="#C29B61"/>
            <rect x="81" y="26" width="9" height="64" fill="#C29B61"/>
            <rect x="43" y="81" width="47" height="9" fill="#C29B61"/>
            <rect x="26" y="26" width="32" height="9" fill="#C29B61"/>
            <rect x="26" y="26" width="9" height="26" fill="#C29B61"/>
            <rect x="10" y="43" width="48" height="9" fill="#C29B61"/>
            <rect x="26" y="58" width="9" height="32" fill="#C29B61"/>
            <rect x="65" y="26" width="9" height="48" fill="#C29B61"/>
            <rect x="43" y="65" width="31" height="9" fill="#C29B61"/>
          </svg>
        </div>
        <div>
          <span class="brand-title">Firstline Interiors</span>
          <span class="portal-badge">Track My Unit</span>
        </div>
      </a>
      <div class="topbar-actions">
        <a class="btn btn-outline btn-sm" href="/">Back to Website</a>
        <button type="button" class="btn btn-outline btn-sm" id="portal-logout-btn" hidden>Sign Out</button>
      </div>
    </div>
  </header>

  <main class="container">
    <!-- Login Gate -->
    <section id="portal-login-view" class="login-shell" hidden>
      <h1>Firstline Interiors Portal</h1>
      <p>Sign in with your Unit Reference (<span class="mono">FL-...</span>) or Studio Administrator credentials.</p>
      <div id="portal-login-error" class="error-banner" hidden></div>
      <form id="portal-login-form">
        <div class="field">
          <label for="portal-ref">Project Reference ID (FL-...) or Studio Username (admin)</label>
          <input class="input mono" id="portal-ref" name="identifier" required placeholder="e.g. FL-DEMO-101 or admin">
        </div>
        <div class="field">
          <label for="portal-cred">Client Email / Portal PIN or Admin Passcode</label>
          <input class="input" id="portal-cred" name="secret" type="password" required placeholder="Email, Portal PIN, or Admin Passcode">
        </div>
        <div style="display:grid; gap:10px; margin-top:16px;">
          <button type="submit" class="btn btn-primary" id="portal-login-submit">Sign In</button>
          <button type="button" class="btn btn-outline" id="portal-demo-btn">View Sample Unit (FL-DEMO-101)</button>
        </div>
      </form>
    </section>

    <!-- Authenticated Dashboard -->
    <section id="portal-dashboard-view" hidden>
      <div class="unit-header">
        <div>
          <span class="badge badge-forest mono" id="unit-ref-badge">FL-DEMO-101</span>
          <h1 id="unit-label-heading">Unit</h1>
          <div class="unit-meta" id="unit-client-meta"></div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
          <span class="badge badge-amber" id="unit-handover-badge">Target Handover: --</span>
          <a class="btn btn-primary btn-sm" id="unit-wa-btn" href="https://wa.me/254725366284" target="_blank" rel="noopener">WhatsApp Site Lead</a>
        </div>
      </div>

      <!-- Module 1: Project & Unit Status Timeline -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">1. Project &amp; Unit Status Timeline</h2>
            <p class="card-desc" id="unit-stage-notes">Live turnkey milestone tracking from survey to handover.</p>
          </div>
          <span class="badge badge-forest" id="unit-current-stage-badge">--</span>
        </div>
        <div class="card-body">
          <div class="stepper" id="portal-stepper"></div>
          <div class="site-lead-bar">
            <div>
              <div style="font-size:11.5px;color:var(--muted-foreground);text-transform:uppercase;letter-spacing:0.04em;">Assigned Site Lead</div>
              <strong id="unit-site-lead" style="font-size:14px;">--</strong>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a class="btn btn-outline btn-sm" id="unit-lead-tel" href="tel:+254725366284">Call Site Lead</a>
              <a class="btn btn-primary btn-sm" id="unit-lead-wa" href="https://wa.me/254725366284" target="_blank" rel="noopener">Escalate via WhatsApp</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Module 2: Itemized BOQ & Variation Orders -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">2. Itemized BOQ &amp; Variation Orders</h2>
            <p class="card-desc">Approved Bill of Quantities and client-authorized scope variations in KES.</p>
          </div>
          <span class="badge badge-forest tabular-nums" id="boq-total-badge">Base BOQ: KES 0</span>
        </div>
        <div class="card-body">
          <div class="table-wrap" style="margin-bottom:20px;">
            <table>
              <thead>
                <tr><th>SKU</th><th>Specification</th><th>Qty</th><th>Rate (KES)</th><th>Total (KES)</th></tr>
              </thead>
              <tbody id="portal-boq-tbody"></tbody>
            </table>
          </div>
          <h3 style="margin:0 0 10px;font-size:13.5px;font-weight:600;">Variation Orders</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Variation</th><th>Details</th><th>Amount (KES)</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody id="portal-variations-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Module 3: Weekly Site & Factory Progress Feed -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">3. Weekly Site &amp; Factory Progress Feed</h2>
            <p class="card-desc">Timestamped Foshan workshop QC &amp; Nairobi/Mombasa site installation updates.</p>
          </div>
          <div class="pill-row" id="portal-feed-filters">
            <button type="button" class="pill-btn active" data-feed-cat="All">All</button>
            <button type="button" class="pill-btn" data-feed-cat="Workshop Joinery">Workshop Joinery</button>
            <button type="button" class="pill-btn" data-feed-cat="Site First-Fix">Site First-Fix</button>
            <button type="button" class="pill-btn" data-feed-cat="Installation">Installation</button>
            <button type="button" class="pill-btn" data-feed-cat="Inspection">Inspection</button>
          </div>
        </div>
        <div class="card-body">
          <div class="feed-grid" id="portal-feed-grid"></div>
        </div>
      </div>

      <!-- Module 4: Payments, Invoices & Milestone Statements -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">4. Payments, Invoices &amp; Milestone Statements</h2>
            <p class="card-desc">Contract financial summary, installment schedule, and downloadable receipts.</p>
          </div>
        </div>
        <div class="card-body">
          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Total Contract Sum</div>
              <div class="kpi-value tabular-nums" id="pay-kpi-total">KES 0</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Total Paid</div>
              <div class="kpi-value tabular-nums" id="pay-kpi-paid">KES 0</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Balance Remaining</div>
              <div class="kpi-value tabular-nums" id="pay-kpi-balance" style="color:var(--amber);">KES 0</div>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Milestone Installment</th><th>Amount (KES)</th><th>Due Date</th><th>Paid Date</th><th>Status</th><th>Receipt</th></tr>
              </thead>
              <tbody id="portal-payments-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Module 5: Drawings, Finishes & Handover Vault -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">5. Drawings, Finishes &amp; Handover Vault</h2>
            <p class="card-desc">Approved floorplans, 3D renders, material spec sheets, warranties, and handover certificates.</p>
          </div>
        </div>
        <div class="card-body">
          <div class="vault-grid" id="portal-vault-grid"></div>
        </div>
      </div>

      <!-- Module 6: Snag List & Defect Liability Tracker -->
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">6. Snag List &amp; Defect Liability Tracker</h2>
            <p class="card-desc">Inspect punch-list items or report a new snag directly to our site engineering desk.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="open-snag-modal-btn">+ Log a Snag Item</button>
        </div>
        <div class="card-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Area / Location</th><th>Description</th><th>Reported By</th><th>Status</th><th>Photo</th></tr>
              </thead>
              <tbody id="portal-snags-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </main>

  <dialog id="snag-dialog" class="snag-dialog" aria-labelledby="snag-dialog-title">
    <div style="padding:18px 22px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center;">
      <h2 id="snag-dialog-title" style="margin:0; font-size:16px; font-weight:600;">Log a Snag Item</h2>
      <button type="button" class="btn btn-outline btn-sm" id="close-snag-modal-btn">Close</button>
    </div>
    <form id="snag-form" style="padding:18px 22px;">
      <div class="field">
        <label for="snag-area">Room / Location Area *</label>
        <input class="input" id="snag-area" name="location_area" required placeholder="e.g. Master Bathroom — Vanity Mirror">
      </div>
      <div class="field">
        <label for="snag-desc">Issue Description *</label>
        <textarea class="textarea" id="snag-desc" name="description" required placeholder="Describe the adjustment, finish touch-up, or alignment needed..."></textarea>
      </div>
      <div class="field">
        <label for="snag-file">Attach Photo (Optional, JPEG/PNG/WebP max 8 MB)</label>
        <input type="file" id="snag-file" accept="image/jpeg,image/png,image/webp">
        <input type="hidden" id="snag-photo-url" name="photo_url" value="">
        <span id="snag-upload-status" style="font-size:11.5px; color:var(--muted-foreground);"></span>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
        <button type="button" class="btn btn-outline" id="cancel-snag-btn">Cancel</button>
        <button type="submit" class="btn btn-primary" id="submit-snag-btn">Submit Snag Item</button>
      </div>
    </form>
  </dialog>

  <div class="toast-viewport" id="portal-toast-viewport" aria-live="polite"></div>

  <script>
    (function () {
      const loginView = document.getElementById('portal-login-view');
      const dashView = document.getElementById('portal-dashboard-view');
      const logoutBtn = document.getElementById('portal-logout-btn');
      const loginError = document.getElementById('portal-login-error');
      const loginForm = document.getElementById('portal-login-form');
      const snagDialog = document.getElementById('snag-dialog');
      const snagForm = document.getElementById('snag-form');
      const kesFmt = new Intl.NumberFormat('en-KE');
      let portalData = null;
      let activeFeedCat = 'All';

      function esc(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
      }

      function toast(msg) {
        const vp = document.getElementById('portal-toast-viewport');
        const el = document.createElement('div');
        el.className = 'toast';
        el.textContent = msg;
        vp.appendChild(el);
        setTimeout(function () { if (el.parentNode) el.remove(); }, 3800);
      }

      function showLogin(msg) {
        loginView.hidden = false;
        dashView.hidden = true;
        logoutBtn.hidden = true;
        if (msg) {
          loginError.textContent = msg;
          loginError.hidden = false;
        } else {
          loginError.hidden = true;
        }
      }

      function renderFeed() {
        const grid = document.getElementById('portal-feed-grid');
        const items = (portalData && portalData.updates || []).filter(function (u) {
          return activeFeedCat === 'All' || u.category === activeFeedCat;
        });
        if (!items.length) {
          grid.innerHTML = '<div style="grid-column:1/-1;color:var(--muted-foreground);font-size:13px;">No updates in this category yet.</div>';
          return;
        }
        grid.innerHTML = items.map(function (u) {
          return (
            '<article class="feed-card">' +
              (u.media_url ? '<img class="feed-img" src="' + esc(u.media_url) + '" alt="' + esc(u.title) + '" loading="lazy">' : '') +
              '<div class="feed-body">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                  '<span class="badge badge-forest">' + esc(u.category) + '</span>' +
                  '<span style="font-size:11px;color:var(--muted-foreground);">' + esc(String(u.created_at || '').slice(0, 10)) + '</span>' +
                '</div>' +
                '<h3 class="feed-title">' + esc(u.title) + '</h3>' +
                '<p class="feed-notes">' + esc(u.notes) + '</p>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }

      function renderDashboard(data) {
        portalData = data;
        loginView.hidden = true;
        dashView.hidden = false;
        logoutBtn.hidden = false;

        const p = data.project || {};
        document.getElementById('unit-ref-badge').textContent = p.reference_id || '--';
        document.getElementById('unit-label-heading').textContent = p.unit_label || 'Client Unit';
        document.getElementById('unit-client-meta').textContent =
          (p.client_name || '') + (p.client_email ? ' · ' + p.client_email : '') + (p.client_phone ? ' · ' + p.client_phone : '');
        document.getElementById('unit-handover-badge').textContent = 'Target Handover: ' + (p.target_handover_date || 'TBD');
        document.getElementById('unit-current-stage-badge').textContent = p.current_stage || '--';
        document.getElementById('unit-stage-notes').textContent = p.stage_notes || 'Turnkey project execution in progress.';
        document.getElementById('unit-site-lead').textContent =
          (p.site_lead_name || 'Firstline Site Desk') + (p.site_lead_phone ? ' (' + p.site_lead_phone + ')' : '');

        const cleanPhone = String(p.site_lead_phone || '+254725366284').replace(/[^0-9]/g, '') || '254725366284';
        const waMsg = encodeURIComponent('Hello Firstline Interiors, regarding ' + (p.reference_id || '') + ' (' + (p.unit_label || '') + '): ');
        document.getElementById('unit-wa-btn').href = 'https://wa.me/' + cleanPhone + '?text=' + waMsg;
        document.getElementById('unit-lead-wa').href = 'https://wa.me/' + cleanPhone + '?text=' + waMsg;
        document.getElementById('unit-lead-tel').href = 'tel:' + (p.site_lead_phone || '+254725366284');

        // Module 1: Stepper
        document.getElementById('portal-stepper').innerHTML = (data.milestones || []).map(function (m) {
          const badgeCls = m.status === 'completed' ? 'badge-forest' : (m.status === 'in_progress' ? 'badge-amber' : 'badge-muted');
          const statusLabel = m.status === 'completed' ? 'Completed' : (m.status === 'in_progress' ? 'In Progress' : 'Upcoming');
          return (
            '<div class="step-box ' + esc(m.status) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<span class="step-num">Stage 0' + esc(m.stage_order) + '</span>' +
                '<span class="badge ' + badgeCls + '">' + statusLabel + '</span>' +
              '</div>' +
              '<div class="step-title">' + esc(m.stage_name) + '</div>' +
              '<div class="step-date">' + (m.completed_date ? ('Done: ' + esc(m.completed_date)) : (m.target_date ? ('Target: ' + esc(m.target_date)) : 'Scheduled')) + '</div>' +
              (m.summary ? '<div class="step-summary">' + esc(m.summary) + '</div>' : '') +
            '</div>'
          );
        }).join('');

        // Module 2: BOQ & Variations
        const boqItems = p.approved_boq || [];
        let boqSum = 0;
        document.getElementById('portal-boq-tbody').innerHTML = boqItems.length ? boqItems.map(function (b) {
          const total = Number(b.total_kes) || (Number(b.qty || 1) * Number(b.rate_kes || 0));
          boqSum += total;
          return (
            '<tr>' +
              '<td class="mono">' + esc(b.sku || 'BOQ') + '</td>' +
              '<td>' + esc(b.title) + '</td>' +
              '<td class="tabular-nums">' + esc(b.qty || 1) + ' ' + esc(b.unit || '') + '</td>' +
              '<td class="tabular-nums">' + (Number(b.rate_kes) > 0 ? kesFmt.format(Number(b.rate_kes)) : 'Quoted') + '</td>' +
              '<td class="tabular-nums"><strong>' + (total > 0 ? kesFmt.format(total) : 'Included') + '</strong></td>' +
            '</tr>'
          );
        }).join('') : '<tr><td colspan="5" style="color:var(--muted-foreground);">BOQ schedule is being finalized.</td></tr>';
        document.getElementById('boq-total-badge').textContent = 'Base BOQ: KES ' + kesFmt.format(boqSum);

        const vars = data.variations || [];
        document.getElementById('portal-variations-tbody').innerHTML = vars.length ? vars.map(function (v) {
          const isApproved = v.status === 'approved';
          const badgeCls = isApproved ? 'badge-forest' : (v.status === 'pending_approval' ? 'badge-amber' : 'badge-muted');
          const statusTxt = isApproved ? ('Approved ' + String(v.approved_at || '').slice(0, 10)) : (v.status === 'pending_approval' ? 'Pending Approval' : 'Declined');
          return (
            '<tr>' +
              '<td><strong>' + esc(v.title) + '</strong></td>' +
              '<td style="color:var(--muted-foreground);">' + esc(v.description) + '</td>' +
              '<td class="tabular-nums"><strong>KES ' + kesFmt.format(Number(v.amount_kes || 0)) + '</strong></td>' +
              '<td><span class="badge ' + badgeCls + '">' + esc(statusTxt) + '</span></td>' +
              '<td>' +
                (v.status === 'pending_approval'
                  ? '<button type="button" class="btn btn-primary btn-sm" data-approve-var="' + esc(v.id) + '">Approve Variation</button>'
                  : '<span style="font-size:12px;color:var(--muted-foreground);">Recorded</span>') +
              '</td>' +
            '</tr>'
          );
        }).join('') : '<tr><td colspan="5" style="color:var(--muted-foreground);">No variation orders logged.</td></tr>';

        // Module 3: Feed
        renderFeed();

        // Module 4: Payments
        const pays = data.payments || [];
        let totalContract = 0;
        let totalPaid = 0;
        pays.forEach(function (pay) {
          const amt = Number(pay.amount_kes || 0);
          totalContract += amt;
          if (pay.status === 'paid') totalPaid += amt;
        });
        document.getElementById('pay-kpi-total').textContent = 'KES ' + kesFmt.format(totalContract);
        document.getElementById('pay-kpi-paid').textContent = 'KES ' + kesFmt.format(totalPaid);
        document.getElementById('pay-kpi-balance').textContent = 'KES ' + kesFmt.format(Math.max(0, totalContract - totalPaid));

        document.getElementById('portal-payments-tbody').innerHTML = pays.length ? pays.map(function (pay) {
          const badgeCls = pay.status === 'paid' ? 'badge-forest' : (pay.status === 'due' ? 'badge-amber' : 'badge-muted');
          return (
            '<tr>' +
              '<td><strong>' + esc(pay.installment_label) + '</strong></td>' +
              '<td class="tabular-nums">KES ' + kesFmt.format(Number(pay.amount_kes || 0)) + '</td>' +
              '<td>' + esc(pay.due_date || '--') + '</td>' +
              '<td>' + esc(pay.paid_date || '--') + '</td>' +
              '<td><span class="badge ' + badgeCls + '" style="text-transform:capitalize;">' + esc(pay.status) + '</span></td>' +
              '<td>' + (pay.receipt_url ? '<a class="btn btn-outline btn-sm" href="' + esc(pay.receipt_url) + '" target="_blank" rel="noopener">View Receipt</a>' : '<span style="color:var(--muted-foreground);font-size:12px;">Pending</span>') + '</td>' +
            '</tr>'
          );
        }).join('') : '<tr><td colspan="6" style="color:var(--muted-foreground);">No payment milestones scheduled yet.</td></tr>';

        // Module 5: Vault
        const docs = data.documents || [];
        document.getElementById('portal-vault-grid').innerHTML = docs.length ? docs.map(function (d) {
          return (
            '<div class="vault-card">' +
              '<div>' +
                '<span class="badge badge-forest">' + esc(d.doc_type) + '</span>' +
                '<div style="font-weight:600;margin-top:8px;font-size:13.5px;">' + esc(d.doc_title) + '</div>' +
                '<div style="font-size:11.5px;color:var(--muted-foreground);margin-top:4px;">Uploaded ' + esc(String(d.uploaded_at || '').slice(0, 10)) + '</div>' +
              '</div>' +
              '<a class="btn btn-outline btn-sm" href="' + esc(d.file_url) + '" target="_blank" rel="noopener">Open / Download</a>' +
            '</div>'
          );
        }).join('') : '<div style="color:var(--muted-foreground);font-size:13px;">No vault documents uploaded yet.</div>';

        // Module 6: Snags
        const snags = data.snags || [];
        document.getElementById('portal-snags-tbody').innerHTML = snags.length ? snags.map(function (s) {
          const badgeCls = s.status === 'Resolved' ? 'badge-forest' : 'badge-amber';
          return (
            '<tr>' +
              '<td><strong>' + esc(s.location_area) + '</strong></td>' +
              '<td>' + esc(s.description) + '</td>' +
              '<td>' + esc(s.reported_by) + '</td>' +
              '<td><span class="badge ' + badgeCls + '">' + esc(s.status) + '</span></td>' +
              '<td>' + (s.photo_url ? '<a class="btn btn-outline btn-sm" href="' + esc(s.photo_url) + '" target="_blank" rel="noopener">Photo</a>' : '--') + '</td>' +
            '</tr>'
          );
        }).join('') : '<tr><td colspan="5" style="color:var(--muted-foreground);">No snag items logged.</td></tr>';
      }

      async function loadSession() {
        try {
          const res = await fetch('/api/portal/me');
          if (!res.ok) { showLogin(); return; }
          const data = await res.json();
          if (data && data.ok) renderDashboard(data);
          else showLogin();
        } catch {
          showLogin();
        }
      }

      document.getElementById('portal-demo-btn').addEventListener('click', function () {
        document.getElementById('portal-ref').value = 'FL-DEMO-101';
        document.getElementById('portal-cred').value = '2026FL';
        loginForm.requestSubmit();
      });

      loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        loginError.hidden = true;
        const btn = document.getElementById('portal-login-submit');
        btn.disabled = true;
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              identifier: document.getElementById('portal-ref').value.trim(),
              secret: document.getElementById('portal-cred').value.trim()
            })
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            showLogin((data && data.error) || 'Invalid credentials.');
          } else if (data.role === 'admin' && data.redirect) {
            window.location.href = data.redirect;
          } else {
            renderDashboard(data);
            toast('Signed in to ' + data.project.reference_id);
          }
        } catch {
          showLogin('Network error signing in. Please try again.');
        } finally {
          btn.disabled = false;
        }
      });

      logoutBtn.addEventListener('click', async function () {
        await fetch('/api/portal/logout', { method: 'POST' });
        portalData = null;
        showLogin();
      });

      document.getElementById('portal-feed-filters').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-feed-cat]');
        if (!btn) return;
        activeFeedCat = btn.dataset.feedCat;
        document.querySelectorAll('#portal-feed-filters .pill-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderFeed();
      });

      document.getElementById('portal-variations-tbody').addEventListener('click', async function (e) {
        const btn = e.target.closest('[data-approve-var]');
        if (!btn) return;
        btn.disabled = true;
        try {
          const res = await fetch('/api/portal/variations/' + encodeURIComponent(btn.dataset.approveVar) + '/approve', {
            method: 'POST'
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            renderDashboard(data);
            toast('Variation order approved.');
          } else {
            toast((data && data.error) || 'Could not approve variation.');
            btn.disabled = false;
          }
        } catch {
          toast('Network error.');
          btn.disabled = false;
        }
      });

      document.getElementById('open-snag-modal-btn').addEventListener('click', function () {
        snagForm.reset();
        document.getElementById('snag-photo-url').value = '';
        document.getElementById('snag-upload-status').textContent = '';
        snagDialog.showModal();
      });
      document.getElementById('close-snag-modal-btn').addEventListener('click', function () { snagDialog.close(); });
      document.getElementById('cancel-snag-btn').addEventListener('click', function () { snagDialog.close(); });

      document.getElementById('snag-file').addEventListener('change', async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        const st = document.getElementById('snag-upload-status');
        st.textContent = 'Uploading photo...';
        try {
          const fd = new FormData();
          fd.append('file', file);
          const res = await fetch('/api/portal/upload', { method: 'POST', body: fd });
          const data = await res.json();
          if (res.ok && data.ok && data.url) {
            document.getElementById('snag-photo-url').value = data.url;
            st.textContent = 'Photo attached (' + file.name + ')';
          } else {
            st.textContent = (data && data.error) || 'Upload failed.';
          }
        } catch {
          st.textContent = 'Upload failed.';
        }
      });

      snagForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const btn = document.getElementById('submit-snag-btn');
        btn.disabled = true;
        try {
          const res = await fetch('/api/portal/snags', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              location_area: document.getElementById('snag-area').value.trim(),
              description: document.getElementById('snag-desc').value.trim(),
              photo_url: document.getElementById('snag-photo-url').value.trim()
            })
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            snagDialog.close();
            renderDashboard(data);
            toast('Snag item logged.');
          } else {
            toast((data && data.error) || 'Unable to log snag.');
          }
        } catch {
          toast('Network error.');
        } finally {
          btn.disabled = false;
        }
      });

      loadSession();
    })();
  </script>
</body>
</html>`;

function portalHtmlResponse() {
  return new Response(PORTAL_HTML, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' https: data: blob:"
    }
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/portal' || url.pathname === '/portal/' || url.pathname === '/login' || url.pathname === '/login/') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return methodNotAllowed('GET, HEAD');
      return portalHtmlResponse();
    }

    if (url.pathname === '/api/auth/login') {
      return handleUnifiedLogin(request, env);
    }

    if (url.pathname === '/api/admin/logout') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      return jsonResponse({ ok: true }, 200, { 'Set-Cookie': adminCookieHeader('', 0, url) });
    }

    if (url.pathname.startsWith('/api/portal/')) {
      return handlePortalApi(request, env);
    }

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
      const authError = await requireAdmin(request, env);
      return authError || handleKvLeads(request, env);
    }

    if (url.pathname === '/admin' || url.pathname.startsWith('/api/admin')) {
      const authError = await requireAdmin(request, env);
      if (authError) return authError;
      if (url.pathname === '/admin') {
        if (request.method !== 'GET') return methodNotAllowed('GET');
        return adminHtmlResponse();
      }
      return handleAdminApi(request, env);
    }

    const htmlRoutes = new Set([
      '/',
      '/index.html',
      '/catalog',
      '/catalog.html',
      '/services',
      '/services.html',
      '/brief',
      '/brief.html'
    ]);
    if ((request.method === 'GET' || request.method === 'HEAD') && htmlRoutes.has(url.pathname)) {
      return serveLocalizedIndex(request, env, url);
    }

    return env.ASSETS.fetch(request);
  }
};


function readCookieValue(cookieHeader, name) {
  if (!cookieHeader) return '';
  const parts = String(cookieHeader).split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return part.slice(idx + 1).trim();
      }
    }
  }
  return '';
}

function resolveInitialLanguage(request, url) {
  const queryLang = (url.searchParams.get('lang') || '').trim().toLowerCase();
  if (SUPPORTED_LANGS.has(queryLang)) return queryLang;

  const cookieLang = readCookieValue(request.headers.get('cookie'), 'fl_lang').trim().toLowerCase();
  if (SUPPORTED_LANGS.has(cookieLang)) return cookieLang;

  const country = request.cf && request.cf.country
    ? String(request.cf.country).trim().toUpperCase()
    : '';
  return GEO_COUNTRY_LANG[country] || 'en';
}

async function serveLocalizedIndex(request, env, url) {
  const detectedLang = resolveInitialLanguage(request, url);
  const assetResponse = await env.ASSETS.fetch(request);
  const headers = new Headers(assetResponse.headers);
  headers.set('X-Detected-Lang', detectedLang);
  headers.append('Vary', 'Cookie');
  headers.append('Vary', 'CF-IPCountry');

  const contentType = headers.get('content-type') || '';
  if (request.method === 'HEAD' || assetResponse.status !== 200 || !contentType.includes('text/html')) {
    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers
    });
  }

  let html = await assetResponse.text();
  const injection = `<meta name="fl-detected-lang" content="${detectedLang}">\n  <script>window.__FL_DETECTED_LANG__=${JSON.stringify(detectedLang)};</script>\n`;
  if (html.includes('</head>')) {
    html = html.replace('</head>', `${injection}</head>`);
  } else {
    html = injection + html;
  }
  headers.delete('Content-Length');
  return new Response(html, {
    status: assetResponse.status,
    statusText: assetResponse.statusText,
    headers
  });
}
