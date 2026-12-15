import { methodNotAllowed, streamR2Object, streamR2RangeObject } from '../services/r2.js';

export async function serveMedia(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return methodNotAllowed('GET, HEAD');
  }

  // Always serve bundled static media assets (/media/intro.mp4 and /media/videos/*) directly from ASSETS
  if ((url.pathname === '/media/intro.mp4' || url.pathname.startsWith('/media/videos/')) && env.ASSETS) {
    return env.ASSETS.fetch(request);
  }

  if (url.pathname === '/media/showroom.mp4') {
    return streamR2RangeObject(request, env, 'showroom.mp4', 'video/mp4');
  }

  return streamR2Object(request, env);
}
