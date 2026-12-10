export const SUPPORTED_LANGS = new Set(['en', 'fr', 'pt', 'it', 'es', 'ar', 'zh', 'hi']);
export const RTL_LANGS = new Set(['ar']);

export const GEO_COUNTRY_LANG = {
  FR: 'fr',
  PT: 'pt',
  IT: 'it',
  ES: 'es',
  AE: 'ar',
  CN: 'zh',
  IN: 'hi'
};

export function readCookieValue(cookieHeader, name) {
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

export function resolveInitialLanguage(request, url) {
  const queryLang = (url.searchParams.get('lang') || '').trim().toLowerCase();
  if (SUPPORTED_LANGS.has(queryLang)) return queryLang;

  const cookieLang = readCookieValue(request.headers.get('cookie'), 'fl_lang').trim().toLowerCase();
  if (SUPPORTED_LANGS.has(cookieLang)) return cookieLang;

  const country = request.cf && request.cf.country
    ? String(request.cf.country).trim().toUpperCase()
    : '';
  return GEO_COUNTRY_LANG[country] || 'en';
}
