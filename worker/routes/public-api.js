import { SUPPORTED_LANGS } from '../config/locales.js';
import { getActiveCatalogSkus, insertInquiry } from '../services/d1.js';
import { sendBriefNotification, writeLeadToKv } from '../services/notifications.js';
import { jsonResponse, methodNotAllowed, uploadBriefAttachment } from '../services/r2.js';

const MAX_BODY_BYTES = 64 * 1024;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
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
      'organization',
      'phone',
      'email',
      'location',
      'scope',
      'sector',
      'timeline',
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
    organization: readText(data, 'organization', 200),
    phone: readText(data, 'phone', 60, true),
    email: readText(data, 'email', 254, true),
    location: readText(data, 'location', 200, true),
    scope: readText(data, 'scope', 300),
    sector: readText(data, 'sector', 120),
    timeline: readText(data, 'timeline', 120),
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

export async function handlePublicCatalog(request, env) {
  if (request.method !== 'GET') return methodNotAllowed('GET');
  if (!env.DB) return jsonResponse({ ok: false, error: 'Catalog is unavailable.' }, 503);
  try {
    const data = await getActiveCatalogSkus(env.DB);
    return jsonResponse({ ok: true, ...data });
  } catch (error) {
    console.error('Unable to read public catalog from D1.', error);
    return jsonResponse({ ok: false, error: 'Catalog is unavailable.' }, 500);
  }
}

export async function handleInquirySubmit(request, env, ctx) {
  if (request.method !== 'POST') return methodNotAllowed('POST');
  if (!env.DB || !env.FIRSTLINE_LEADS) {
    return jsonResponse({ ok: false, error: 'Inquiry storage is unavailable.' }, 503);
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
    await insertInquiry(env.DB, id, lead);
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
    await writeLeadToKv(env.FIRSTLINE_LEADS, id, lead);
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

  const emailResult = await sendBriefNotification(lead, new URL(request.url).origin, env);
  return jsonResponse({
    ok: true,
    ref: lead.ref,
    emailSent: Boolean(emailResult && emailResult.ok),
    emailError: emailResult && !emailResult.ok ? emailResult.error : ''
  });
}

export async function handleUploadBrief(request, env) {
  if (request.method !== 'POST') return methodNotAllowed('POST');
  return uploadBriefAttachment(request, env, 'briefs');
}

export async function handleEmailBrief(request, env) {
  if (request.method !== 'POST') return methodNotAllowed('POST');

  let rawData;
  try {
    rawData = await parseSubmission(request);
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, emailSent: false, emailError: error.message }, error.status);
    }
    return jsonResponse({ ok: false, emailSent: false, emailError: 'Invalid request payload.' }, 400);
  }

  const normalizedInput = {
    ref: typeof rawData.ref === 'string' && rawData.ref.trim() ? rawData.ref.trim() : `FL-QUICK-${Date.now()}`,
    name: typeof rawData.name === 'string' && rawData.name.trim() ? rawData.name.trim() : 'Website Visitor (Quick Schedule)',
    organization: typeof rawData.organization === 'string' ? rawData.organization.trim() : '',
    phone: typeof rawData.phone === 'string' && rawData.phone.trim() ? rawData.phone.trim() : 'Not provided',
    email: typeof rawData.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawData.email.trim())
      ? rawData.email.trim()
      : 'noreply@firstlineinteriors.co.ke',
    location: typeof rawData.location === 'string' && rawData.location.trim() ? rawData.location.trim() : 'Not specified',
    scope: typeof rawData.scope === 'string' ? rawData.scope.trim() : 'Quick Schedule / Email Brief',
    sector: typeof rawData.sector === 'string' ? rawData.sector.trim() : '',
    timeline: typeof rawData.timeline === 'string' ? rawData.timeline.trim() : '',
    selected_brief_items: typeof rawData.selected_brief_items === 'string' ? rawData.selected_brief_items.trim() : '',
    estimator_summary: typeof rawData.estimator_summary === 'string' ? rawData.estimator_summary.trim() : '',
    notes: typeof rawData.notes === 'string' ? rawData.notes.trim() : '',
    attachment_name: typeof rawData.attachment_name === 'string' ? rawData.attachment_name.trim() : '',
    attachment_url: typeof rawData.attachment_url === 'string' ? rawData.attachment_url.trim() : ''
  };

  let lead;
  try {
    lead = normalizeLead(normalizedInput);
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, emailSent: false, emailError: error.message }, error.status);
    }
    return jsonResponse({ ok: false, emailSent: false, emailError: 'Invalid brief fields.' }, 400);
  }

  const emailResult = await sendBriefNotification(lead, new URL(request.url).origin, env);
  const ok = Boolean(emailResult && emailResult.ok);
  return jsonResponse({
    ok,
    ref: lead.ref,
    emailSent: ok,
    emailError: !ok && emailResult ? (emailResult.error || 'Delivery error') : ''
  });
}

function hashTextKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export async function handleI18nTranslate(request, env) {
  if (request.method !== 'POST') return methodNotAllowed('POST');

  let body;
  try {
    const raw = await readBody(request);
    body = JSON.parse(new TextDecoder().decode(raw));
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse({ ok: false, error: error.message }, error.status);
    }
    return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
  }

  const targetLang = String(body.targetLang || '').trim().toLowerCase();
  if (!SUPPORTED_LANGS.has(targetLang) || targetLang === 'en') {
    return jsonResponse({ ok: false, error: 'Unsupported targetLang.' }, 400);
  }

  if (!Array.isArray(body.texts)) {
    return jsonResponse({ ok: false, error: 'texts must be an array.' }, 400);
  }

  const uniqueTexts = [];
  const seen = new Set();
  for (const item of body.texts) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > 600 || seen.has(trimmed)) continue;
    seen.add(trimmed);
    uniqueTexts.push(trimmed);
    if (uniqueTexts.length >= 60) break;
  }

  const translations = {};
  const uncached = [];

  await Promise.all(uniqueTexts.map(async (text) => {
    const kvKey = `i18n:${targetLang}:${hashTextKey(text)}`;
    if (env.FIRSTLINE_LEADS) {
      try {
        const cached = await env.FIRSTLINE_LEADS.get(kvKey);
        if (cached) {
          translations[text] = cached;
          return;
        }
      } catch {}
    }
    uncached.push({ text, kvKey });
  }));

  if (uncached.length > 0 && env.AI && typeof env.AI.run === 'function') {
    const BATCH = 10;
    for (let i = 0; i < uncached.length; i += BATCH) {
      const slice = uncached.slice(i, i + BATCH);
      await Promise.all(slice.map(async ({ text, kvKey }) => {
        try {
          const out = await env.AI.run('@cf/meta/m2m100-1.2b', {
            text,
            source_lang: 'en',
            target_lang: targetLang
          });
          const translated = out && typeof out.translated_text === 'string'
            ? out.translated_text.trim()
            : '';
          if (translated) {
            translations[text] = translated;
            if (env.FIRSTLINE_LEADS) {
              await env.FIRSTLINE_LEADS.put(kvKey, translated, {
                expirationTtl: 60 * 60 * 24 * 90
              }).catch(() => {});
            }
          }
        } catch (err) {
          console.error('Workers AI translation error:', err);
        }
      }));
    }
  }

  return jsonResponse({ ok: true, translations });
}
