import { methodNotAllowed, streamR2Object, streamR2RangeObject } from '../services/r2.js';

export async function serveMedia(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return methodNotAllowed('GET, HEAD');
  }

  // Stream primary hero/showroom MP4s from R2 with full HTTP 206 byte-range support (fallback to ASSETS)
  if (url.pathname === '/media/intro.mp4' || url.pathname === '/media/showroom.mp4') {
    const key = url.pathname.slice('/media/'.length);
    if (env.MEDIA) {
      const r2Res = await streamR2RangeObject(request, env, key, 'video/mp4');
      if (r2Res.status !== 404) return r2Res;
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
  }

  // Serve bundled static video clips (/media/videos/* and /media/com-hero-showroom.mp4) directly from ASSETS
  if ((url.pathname === '/media/com-hero-showroom.mp4' || url.pathname.startsWith('/media/videos/')) && env.ASSETS) {
    return env.ASSETS.fetch(request);
  }

  return streamR2Object(request, env);
}
