import { methodNotAllowed, streamR2Object } from '../services/r2.js';

export async function serveMedia(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return methodNotAllowed('GET, HEAD');
  }

  // Always serve bundled static media assets (/media/intro.mp4, /media/showroom.mp4, /media/videos/*) directly from ASSETS
  if (
    (url.pathname === '/media/intro.mp4' ||
      url.pathname === '/media/showroom.mp4' ||
      url.pathname.startsWith('/media/videos/')) &&
    env.ASSETS
  ) {
    return env.ASSETS.fetch(request);
  }

  return streamR2Object(request, env);
}
