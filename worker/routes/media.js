import { methodNotAllowed, streamR2Object } from '../services/r2.js';

export async function serveMedia(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return methodNotAllowed('GET, HEAD');
  }

  // Serve bundled static media assets (such as /media/intro.mp4) from ASSETS first
  if (url.pathname === '/media/intro.mp4' && env.ASSETS) {
    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes.status === 200 || assetRes.status === 206) {
      return assetRes;
    }
  }

  return streamR2Object(request, env);
}
