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

const textNodeOriginals = new WeakMap();
let isApplyingAutoTranslate = false;
let autoTranslateTimer = null;
let domObserver = null;

function readLangCache(lang) {
  try {
    const raw = localStorage.getItem('fl_i18n_cache_' + lang);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLangCache(lang, cache) {
  try {
    localStorage.setItem('fl_i18n_cache_' + lang, JSON.stringify(cache));
  } catch {}
}

function shouldSkipText(raw) {
  const s = (raw || '').trim();
  if (!s || s.length < 2) return true;
  if (/^(Firstline Interiors|FirstLine Limited)$/i.test(s)) return true;
  if (/^(EN|FR|PT|IT|ES|AR|ZH|HI)$/i.test(s)) return true;
  if (/^[\d\s.,:%+\-×x/()|·•—–&<>°™©®]+$/i.test(s)) return true;
  if (/^\d+\s*(mm|cm|m|m2|m²|kg|%|USD|KES|SKU)?$/i.test(s)) return true;
  if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(s)) return true;
  if (/^\+?[\d\s\-()]{7,}$/.test(s)) return true;
  if (/^https?:\/\//i.test(s)) return true;
  return false;
}

function restoreEnglishDom() {
  isApplyingAutoTranslate = true;
  try {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const orig = textNodeOriginals.get(node);
      if (orig !== undefined && node.nodeValue !== orig) {
        node.nodeValue = orig;
      }
    }
    document.querySelectorAll('[data-i18n-orig-placeholder]').forEach((el) => {
      if (!el.hasAttribute('data-i18n-placeholder')) {
        el.setAttribute('placeholder', el.dataset.i18nOrigPlaceholder);
      }
    });
    document.querySelectorAll('[data-i18n-orig-aria]').forEach((el) => {
      if (!el.hasAttribute('data-i18n-aria')) {
        el.setAttribute('aria-label', el.dataset.i18nOrigAria);
      }
    });
  } finally {
    isApplyingAutoTranslate = false;
  }
}

async function runAutoTranslateSweep(targetLang) {
  if (targetLang === 'en' || state.currentLang !== targetLang || !document.body) return;

  const cache = readLangCache(targetLang);
  const textTargets = [];
  const attrTargets = [];
  const missingSet = new Set();

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent) continue;
    const tag = parent.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE') continue;
    if (parent.closest('[data-no-i18n], [data-i18n], .lang-dropdown, .mobile-lang-row')) continue;

    if (!textNodeOriginals.has(node)) {
      textNodeOriginals.set(node, node.nodeValue);
    }
    const origRaw = textNodeOriginals.get(node);
    const trimmed = origRaw.trim();
    if (shouldSkipText(trimmed)) continue;

    textTargets.push({ node, origRaw, trimmed });
    if (!cache[trimmed]) missingSet.add(trimmed);
  }

  document.querySelectorAll('[placeholder], [aria-label]').forEach((el) => {
    if (el.closest('[data-no-i18n], .lang-dropdown, .mobile-lang-row')) return;
    if (el.hasAttribute('placeholder') && !el.hasAttribute('data-i18n-placeholder')) {
      if (!el.dataset.i18nOrigPlaceholder) {
        el.dataset.i18nOrigPlaceholder = el.getAttribute('placeholder') || '';
      }
      const orig = el.dataset.i18nOrigPlaceholder.trim();
      if (!shouldSkipText(orig)) {
        attrTargets.push({ el, attr: 'placeholder', orig });
        if (!cache[orig]) missingSet.add(orig);
      }
    }
    if (el.hasAttribute('aria-label') && !el.hasAttribute('data-i18n-aria')) {
      if (!el.dataset.i18nOrigAria) {
        el.dataset.i18nOrigAria = el.getAttribute('aria-label') || '';
      }
      const orig = el.dataset.i18nOrigAria.trim();
      if (!shouldSkipText(orig)) {
        attrTargets.push({ el, attr: 'aria-label', orig });
        if (!cache[orig]) missingSet.add(orig);
      }
    }
  });

  const applyMap = () => {
    if (state.currentLang !== targetLang) return;
    isApplyingAutoTranslate = true;
    try {
      for (const { node: n, origRaw, trimmed } of textTargets) {
        const tr = cache[trimmed];
        if (tr) {
          const lead = origRaw.match(/^\s*/)[0];
          const trail = origRaw.match(/\s*$/)[0];
          const next = lead + tr + trail;
          if (n.nodeValue !== next) n.nodeValue = next;
        }
      }
      for (const { el, attr, orig } of attrTargets) {
        const tr = cache[orig];
        if (tr && el.getAttribute(attr) !== tr) {
          el.setAttribute(attr, tr);
        }
      }
    } finally {
      isApplyingAutoTranslate = false;
    }
  };

  applyMap();

  const missing = Array.from(missingSet);
  if (missing.length === 0) return;

  for (let i = 0; i < missing.length; i += 50) {
    if (state.currentLang !== targetLang) return;
    const chunk = missing.slice(i, i + 50);
    try {
      const res = await fetch('/api/i18n/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetLang, texts: chunk })
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data && data.ok && data.translations) {
        Object.assign(cache, data.translations);
        writeLangCache(targetLang, cache);
        applyMap();
      }
    } catch {}
  }
}

function scheduleAutoTranslate(targetLang) {
  if (autoTranslateTimer) clearTimeout(autoTranslateTimer);
  autoTranslateTimer = setTimeout(() => {
    runAutoTranslateSweep(targetLang);
  }, 60);
}

function ensureDomObserver() {
  if (domObserver || typeof MutationObserver === 'undefined' || !document.body) return;
  domObserver = new MutationObserver(() => {
    if (isApplyingAutoTranslate || state.currentLang === 'en') return;
    scheduleAutoTranslate(state.currentLang);
  });
  domObserver.observe(document.body, { childList: true, subtree: true });
}

export function applyLanguage(lang, persist) {
  const targetLang = I18N_SUPPORTED.has(lang) ? lang : 'en';
  const dict = DICTIONARIES[targetLang] || DICTIONARIES.en;
  state.currentLang = targetLang;

  document.documentElement.setAttribute('lang', targetLang);
  document.documentElement.setAttribute('dir', targetLang === 'ar' ? 'rtl' : 'ltr');

  isApplyingAutoTranslate = true;
  try {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (!el.dataset.i18nOrigText) el.dataset.i18nOrigText = el.textContent;
      const key = el.getAttribute('data-i18n');
      const val = targetLang === 'en'
        ? (DICTIONARIES.en[key] || el.dataset.i18nOrigText)
        : (dict[key] || DICTIONARIES.en[key]);
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      if (!el.dataset.i18nOrigPlaceholder) {
        el.dataset.i18nOrigPlaceholder = el.getAttribute('placeholder') || '';
      }
      const key = el.getAttribute('data-i18n-placeholder');
      const val = targetLang === 'en'
        ? (DICTIONARIES.en[key] || el.dataset.i18nOrigPlaceholder)
        : (dict[key] || DICTIONARIES.en[key]);
      if (val) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      if (!el.dataset.i18nOrigAria) {
        el.dataset.i18nOrigAria = el.getAttribute('aria-label') || '';
      }
      const key = el.getAttribute('data-i18n-aria');
      const val = targetLang === 'en'
        ? (DICTIONARIES.en[key] || el.dataset.i18nOrigAria)
        : (dict[key] || DICTIONARIES.en[key]);
      if (val) el.setAttribute('aria-label', val);
    });
  } finally {
    isApplyingAutoTranslate = false;
  }

  if (targetLang === 'en') {
    restoreEnglishDom();
  } else {
    ensureDomObserver();
    scheduleAutoTranslate(targetLang);
  }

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
