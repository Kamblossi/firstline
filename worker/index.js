import { adminCookieHeader, requireAdmin } from './middleware/auth.js';
import { serveLocalizedHtml } from './middleware/i18n-html.js';
import {
  adminHtmlResponse,
  handleAdminApi,
  handleKvLeads,
  handlePortalApi,
  handleUnifiedLogin,
  portalHtmlResponse
} from './routes/erp-legacy.js';
import { serveMedia } from './routes/media.js';
import {
  handleEmailBrief,
  handleI18nTranslate,
  handleInquirySubmit,
  handlePublicCatalog,
  handleUploadBrief
} from './routes/public-api.js';
import { jsonResponse, methodNotAllowed } from './services/r2.js';

const HTML_ROUTES = new Set([
  '/',
  '/index.html',
  '/projects',
  '/projects/',
  '/projects.html',
  '/projects/portfolio',
  '/projects/portfolio/',
  '/projects-portfolio.html',
  '/projects/renders',
  '/projects/renders/',
  '/projects-renders.html',
  '/projects/vr',
  '/projects/vr/',
  '/projects/videos',
  '/projects/videos/',
  '/about',
  '/about/',
  '/about.html',
  '/about/factory',
  '/about/factory/',
  '/about-factory.html',
  '/about/showroom',
  '/about/showroom/',
  '/about-showroom.html',
  '/vr',
  '/vr/',
  '/videos',
  '/videos/',
  '/faq',
  '/faq/',
  '/faq.html',
  '/about/faq',
  '/about/faq/',
  '/about-faq.html',
  '/about/faq.html',
  '/collections',
  '/collections/',
  '/collections.html',
  '/catalog',
  '/catalog/',
  '/catalog.html',
  '/brief',
  '/brief/',
  '/brief.html',
  '/contact',
  '/contact/',
  '/contact.html'
]);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 301 redirects for moved VR & Videos subpages and removed /projects/all
    const cleanPath = url.pathname.replace(/\/+$/, '') || '/';
    if (cleanPath === '/projects/all') {
      return Response.redirect(`${url.origin}/projects${url.search}`, 301);
    }
    if (cleanPath === '/about/vr' || cleanPath === '/about-vr.html' || cleanPath === '/about-vr') {
      return Response.redirect(`${url.origin}/projects/vr${url.search}`, 301);
    }
    if (cleanPath === '/about/videos' || cleanPath === '/about-videos.html' || cleanPath === '/about-videos') {
      return Response.redirect(`${url.origin}/projects/videos${url.search}`, 301);
    }

    // Preserved internal ERP / Portal routes (for future erp.firstlineinteriors.co.ke)
    if (
      url.pathname === '/portal' ||
      url.pathname === '/portal/' ||
      url.pathname === '/login' ||
      url.pathname === '/login/'
    ) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return methodNotAllowed('GET, HEAD');
      }
      return portalHtmlResponse();
    }

    if (url.pathname === '/api/auth/login') {
      return handleUnifiedLogin(request, env);
    }

    if (url.pathname === '/api/admin/logout') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      return jsonResponse({ ok: true }, 200, {
        'Set-Cookie': adminCookieHeader('', 0, url)
      });
    }

    if (url.pathname.startsWith('/api/portal/')) {
      return handlePortalApi(request, env);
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

    // Public API routes
    if (url.pathname === '/api/catalog') {
      return handlePublicCatalog(request, env);
    }

    if (url.pathname === '/api/inquiry') {
      return handleInquirySubmit(request, env, ctx);
    }

    if (url.pathname === '/api/upload-brief') {
      return handleUploadBrief(request, env);
    }

    if (url.pathname === '/api/email-brief') {
      return handleEmailBrief(request, env);
    }

    if (url.pathname === '/api/i18n/translate') {
      return handleI18nTranslate(request, env);
    }

    // Media streaming (static /media/intro.mp4 via ASSETS + /media/catalog/* & /media/briefs/* via R2)
    if (url.pathname.startsWith('/media/')) {
      return serveMedia(request, env, url);
    }

    // Legacy route consolidation: /showroom & /studio -> /about (301)
    if (
      url.pathname === '/showroom' ||
      url.pathname === '/showroom/' ||
      url.pathname === '/showroom.html' ||
      url.pathname === '/studio' ||
      url.pathname === '/studio/' ||
      url.pathname === '/studio.html'
    ) {
      const target = new URL('/about', url.origin);
      return Response.redirect(target.toString(), 301);
    }

    // Redirect removed /services routes -> /brief (301, preserving query string)
    if (
      url.pathname === '/services' ||
      url.pathname === '/services/' ||
      url.pathname === '/services.html'
    ) {
      const target = new URL('/brief', url.origin);
      target.search = url.search;
      return Response.redirect(target.toString(), 301);
    }

    // Public localized HTML pages
    if ((request.method === 'GET' || request.method === 'HEAD') && HTML_ROUTES.has(url.pathname)) {
      return serveLocalizedHtml(request, env, url);
    }

    return env.ASSETS.fetch(request);
  }
};
