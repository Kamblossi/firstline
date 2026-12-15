export const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
export const ALLOWED_MEDIA_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf'
]);

export function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers
    }
  });
}

export function methodNotAllowed(allow) {
  return jsonResponse(
    { ok: false, error: 'Method not allowed.' },
    405,
    { Allow: allow }
  );
}

export function sanitizeMediaFilename(filename) {
  const basename = String(filename || '').split(/[\\/]/).pop() || 'upload';
  return basename
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 120) || 'upload';
}

export async function uploadBriefAttachment(request, env, prefix = 'briefs') {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return jsonResponse({ ok: false, error: 'Cross-origin uploads are not allowed.' }, 403);
  }
  if (!env.MEDIA) return jsonResponse({ ok: false, error: 'Media storage is unavailable.' }, 503);

  const contentLength = Number(request.headers.get('content-length'));
  if (contentLength > MAX_MEDIA_BYTES + 64 * 1024) {
    return jsonResponse({ ok: false, error: 'Files must be 8 MB or smaller.' }, 413);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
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

export async function streamR2RangeObject(request, env, key, defaultContentType = 'application/octet-stream') {
  if (!env.MEDIA) return jsonResponse({ ok: false, error: 'Media storage is unavailable.' }, 503);

  try {
    const head = await env.MEDIA.head(key);
    if (!head) return jsonResponse({ ok: false, error: 'Media object not found.' }, 404);

    const size = Number(head.size || 0);
    const contentType = head.httpMetadata && head.httpMetadata.contentType
      ? head.httpMetadata.contentType
      : defaultContentType;

    const baseHeaders = new Headers();
    head.writeHttpMetadata(baseHeaders);
    baseHeaders.set('Content-Type', contentType);
    baseHeaders.set('Accept-Ranges', 'bytes');
    baseHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
    baseHeaders.set('X-Content-Type-Options', 'nosniff');
    if (head.httpEtag) baseHeaders.set('ETag', head.httpEtag);

    if (request.method === 'HEAD') {
      baseHeaders.set('Content-Length', String(size));
      return new Response(null, { status: 200, headers: baseHeaders });
    }

    const rangeHeader = request.headers.get('Range');
    if (rangeHeader && size > 0) {
      const m = rangeHeader.match(/^bytes=(\d*)-(\d*)$/i);
      if (!m || (!m[1] && !m[2])) {
        baseHeaders.set('Content-Range', `bytes */${size}`);
        return new Response(null, { status: 416, headers: baseHeaders });
      }
      let start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
      let end = m[1] && m[2] ? Number(m[2]) : size - 1;
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= size || end < start) {
        baseHeaders.set('Content-Range', `bytes */${size}`);
        return new Response(null, { status: 416, headers: baseHeaders });
      }
      end = Math.min(end, size - 1);
      const length = end - start + 1;

      const obj = await env.MEDIA.get(key, { range: { offset: start, length } });
      if (!obj) return jsonResponse({ ok: false, error: 'Media object not found.' }, 404);

      baseHeaders.set('Content-Range', `bytes ${start}-${end}/${size}`);
      baseHeaders.set('Content-Length', String(length));
      return new Response(obj.body, { status: 206, headers: baseHeaders });
    }

    const obj = await env.MEDIA.get(key);
    if (!obj) return jsonResponse({ ok: false, error: 'Media object not found.' }, 404);
    baseHeaders.set('Content-Length', String(size));
    return new Response(obj.body, { status: 200, headers: baseHeaders });
  } catch (error) {
    console.error('Unable to read ranged media from R2.', error);
    return jsonResponse({ ok: false, error: 'Unable to retrieve the media object.' }, 500);
  }
}

export async function streamR2Object(request, env) {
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
