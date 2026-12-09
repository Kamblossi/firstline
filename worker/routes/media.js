import { methodNotAllowed, streamR2Object } from '../services/r2.js';

export async function serveMedia(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return methodNotAllowed('GET, HEAD');
  }

  // Always serve bundled static media assets (/media/intro.mp4) directly from ASSETS
  if (url.pathname === '/media/intro.mp4' && env.ASSETS) {
    return env.ASSETS.fetch(request);
  }

  return streamR2Object(request, env);
}
