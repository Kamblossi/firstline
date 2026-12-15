export const SUPPORTED_LANGS = new Set(['en', 'fr', 'pt', 'it', 'es', 'ar', 'zh', 'hi']);
export const RTL_LANGS = new Set(['ar']);

export const GEO_COUNTRY_LANG = {
  // French
  FR: 'fr', BE: 'fr', CH: 'fr', CA: 'fr', LU: 'fr', MC: 'fr', SN: 'fr', CI: 'fr',
  CM: 'fr', CD: 'fr', CG: 'fr', GA: 'fr', ML: 'fr', BF: 'fr', NE: 'fr', TG: 'fr',
  BJ: 'fr', GN: 'fr', MG: 'fr', RW: 'fr', BI: 'fr', DJ: 'fr', KM: 'fr', HT: 'fr',
  MU: 'fr', SC: 'fr',
  // Portuguese
  PT: 'pt', BR: 'pt', AO: 'pt', MZ: 'pt', CV: 'pt', GW: 'pt', ST: 'pt', TL: 'pt',
  // Italian
  IT: 'it', SM: 'it', VA: 'it',
  // Spanish
  ES: 'es', MX: 'es', CO: 'es', AR: 'es', PE: 'es', VE: 'es', CL: 'es', EC: 'es',
  GT: 'es', CU: 'es', BO: 'es', DO: 'es', HN: 'es', PY: 'es', SV: 'es', NI: 'es',
  CR: 'es', PA: 'es', UY: 'es', GQ: 'es',
  // Arabic
  AE: 'ar', SA: 'ar', QA: 'ar', KW: 'ar', BH: 'ar', OM: 'ar', EG: 'ar', JO: 'ar',
  LB: 'ar', IQ: 'ar', SY: 'ar', YE: 'ar', PS: 'ar', LY: 'ar', TN: 'ar', DZ: 'ar',
  MA: 'ar', SD: 'ar', MR: 'ar', SO: 'ar',
  // Chinese
  CN: 'zh', HK: 'zh', TW: 'zh', MO: 'zh', SG: 'zh',
  // Hindi
  IN: 'hi', NP: 'hi', FJ: 'hi'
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
  if (GEO_COUNTRY_LANG[country]) return GEO_COUNTRY_LANG[country];

  const acceptLang = request.headers.get('accept-language') || '';
  for (const part of acceptLang.split(',')) {
    const code = part.split(';')[0].trim().toLowerCase().slice(0, 2);
    if (SUPPORTED_LANGS.has(code)) return code;
  }

  return 'en';
}
