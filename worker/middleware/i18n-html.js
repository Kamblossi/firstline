import { RTL_LANGS, SUPPORTED_LANGS, resolveInitialLanguage } from '../config/locales.js';

export async function serveLocalizedHtml(request, env, url) {
  const detectedLang = resolveInitialLanguage(request, url);
  const dir = RTL_LANGS.has(detectedLang) ? 'rtl' : 'ltr';

  let assetRequest = request;
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const ROUTE_ALIAS = {
    '/catalog': '/collections',
    '/catalog.html': '/collections',
    '/projects/portfolio': '/projects-portfolio',
    '/projects/renders': '/projects-renders',
    '/about/factory': '/about-factory',
    '/about/showroom': '/about-showroom',
    '/projects/vr': '/about-vr',
    '/vr': '/about-vr',
    '/projects/videos': '/about-videos',
    '/videos': '/about-videos',
    '/about/faq': '/faq',
    '/about/faq.html': '/faq',
    '/about-faq.html': '/faq'
  };
  if (ROUTE_ALIAS[p]) {
    const mappedUrl = new URL(request.url);
    mappedUrl.pathname = ROUTE_ALIAS[p];
    assetRequest = new Request(mappedUrl.toString(), request);
  }

  const assetResponse = await env.ASSETS.fetch(assetRequest);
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
  html = html.replace(/<html\b([^>]*)>/i, (full, attrs) => {
    let updated = attrs.replace(/\blang="[^"]*"/i, `lang="${detectedLang}"`);
    if (!/\blang=/i.test(updated)) updated += ` lang="${detectedLang}"`;
    if (/\bdir=/i.test(updated)) {
      updated = updated.replace(/\bdir="[^"]*"/i, `dir="${dir}"`);
    } else {
      updated += ` dir="${dir}"`;
    }
    return `<html${updated}>`;
  });

  const origin = `${url.protocol}//${url.host}`;
  const cleanPath = url.pathname === '/index.html' ? '/' : url.pathname.replace(/\.html$/, '');
  const hreflangs = Array.from(SUPPORTED_LANGS)
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${origin}${cleanPath}?lang=${l}">`)
    .join('\n  ') + `\n  <link rel="alternate" hreflang="x-default" href="${origin}${cleanPath}">`;
  const injection = `${hreflangs}\n  <meta name="fl-detected-lang" content="${detectedLang}">\n  <script>window.__FL_DETECTED_LANG__=${JSON.stringify(detectedLang)};</script>\n`;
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
