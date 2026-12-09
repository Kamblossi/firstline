import en from './locales/en.js';
import fr from './locales/fr.js';
import pt from './locales/pt.js';
import it from './locales/it.js';
import es from './locales/es.js';
import ar from './locales/ar.js';
import zh from './locales/zh.js';
import hi from './locales/hi.js';
import { state } from './shared.js';

export const I18N_SUPPORTED = new Set(['en', 'fr', 'pt', 'it', 'es', 'ar', 'zh', 'hi']);
const DICTIONARIES = { en, fr, pt, it, es, ar, zh, hi };

function readCookie(name) {
  const parts = (document.cookie || '').split(';');
  for (let i = 0; i < parts.length; i++) {
    const idx = parts[i].indexOf('=');
    if (idx === -1) continue;
    if (parts[i].slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(parts[i].slice(idx + 1).trim());
      } catch {
        return parts[i].slice(idx + 1).trim();
      }
    }
  }
  return '';
}

function persistLanguage(lang) {
  const maxAge = 60 * 60 * 24 * 30;
  document.cookie = 'fl_lang=' + encodeURIComponent(lang) + '; Path=/; Max-Age=' + maxAge + '; SameSite=Lax';
}

export function t(key) {
  const dict = DICTIONARIES[state.currentLang] || DICTIONARIES.en;
  return dict[key] || DICTIONARIES.en[key] || '';
}

export function applyLanguage(lang, persist) {
  const targetLang = I18N_SUPPORTED.has(lang) ? lang : 'en';
  const dict = DICTIONARIES[targetLang] || DICTIONARIES.en;
  state.currentLang = targetLang;

  document.documentElement.setAttribute('lang', targetLang);
  document.documentElement.setAttribute('dir', targetLang === 'ar' ? 'rtl' : 'ltr');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = dict[key] || DICTIONARIES.en[key];
    if (val) el.textContent = val;
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = dict[key] || DICTIONARIES.en[key];
    if (val) el.setAttribute('placeholder', val);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    const val = dict[key] || DICTIONARIES.en[key];
    if (val) el.setAttribute('aria-label', val);
  });

  const codeEl = document.getElementById('langCurrentCode');
  if (codeEl) codeEl.textContent = targetLang.toUpperCase();

  document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
    const active = btn.getAttribute('data-lang-choice') === targetLang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const switcher = document.getElementById('langSwitcher');
  if (switcher && switcher.value !== targetLang) switcher.value = targetLang;

  const isNonEnglish = targetLang !== 'en';
  ['revertEnglishBtn', 'mobileRevertEnglishBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.hidden = !isNonEnglish;
  });

  if (persist) persistLanguage(targetLang);
  document.dispatchEvent(new CustomEvent('fl:langchange', { detail: { lang: targetLang } }));
}

export function initI18n() {
  let initial = 'en';
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = (params.get('lang') || '').trim().toLowerCase();
    if (I18N_SUPPORTED.has(qLang)) initial = qLang;
  } catch {}

  if (initial === 'en') {
    const cookieLang = readCookie('fl_lang').trim().toLowerCase();
    if (I18N_SUPPORTED.has(cookieLang)) {
      initial = cookieLang;
    } else if (typeof window.__FL_DETECTED_LANG__ === 'string' && I18N_SUPPORTED.has(window.__FL_DETECTED_LANG__)) {
      initial = window.__FL_DETECTED_LANG__;
    } else {
      const metaEl = document.querySelector('meta[name="fl-detected-lang"]');
      const metaLang = metaEl ? (metaEl.getAttribute('content') || '').trim().toLowerCase() : '';
      if (I18N_SUPPORTED.has(metaLang)) initial = metaLang;
    }
  }

  applyLanguage(initial, false);

  const switcher = document.getElementById('langSwitcher');
  if (switcher) {
    switcher.addEventListener('change', (e) => {
      applyLanguage(e.target.value, true);
    });
  }

  const langTrigger = document.getElementById('langTrigger');
  const langMenu = document.getElementById('langMenu');
  function closeLangMenu() {
    if (langMenu) langMenu.hidden = true;
    if (langTrigger) langTrigger.setAttribute('aria-expanded', 'false');
  }
  if (langTrigger && langMenu) {
    langTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = langMenu.hidden;
      langMenu.hidden = !willOpen;
      langTrigger.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#langDropdown')) closeLangMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !langMenu.hidden) {
        closeLangMenu();
        langTrigger.focus();
      }
    });
  }

  document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang-choice');
      if (lang) applyLanguage(lang, true);
      closeLangMenu();
    });
  });

  ['revertEnglishBtn', 'mobileRevertEnglishBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', () => {
        applyLanguage('en', true);
      });
    }
  });
}
