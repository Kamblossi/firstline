export const CONFIG = {
  companyName: 'Firstline Interiors',
  tagline: 'Design · Supply · Fix | Turnkey Architectural Interiors & Direct Factory Procurement',
  primaryWhatsApp: '254725366284',
  phones: [
    { display: '+254 725 366 284', tel: '+254725366284', wa: '254725366284', primary: true },
    { display: '+254 711 647 056', tel: '+254711647056', wa: '254711647056', primary: false },
    { display: '+254 714 000 692', tel: '+254714000692', wa: '254714000692', primary: false }
  ],
  email: 'projects@firstlineinteriors.co.ke',
  region: 'Nairobi · Mombasa / Nyali · East Africa',
  logoImageSrc: '/img/firstline-logo-dark-bg.svg',
  logoLightBgSrc: '/img/firstline-logo-light-bg.svg'
};

export const COLLECTION_ORDER = [
  'Hospitality & Commercial',
  'Wall Cladding & Ceilings',
  'Kitchens & Wardrobes',
  'Porcelain & Tiles',
  'Doors',
  'Stone & Slabs',
  'Sanitary Ware & Bathroom',
  'Furniture',
  'Decorative Lighting',
  'Artwork & Wall Decor'
];

export function collectionRank(name) {
  const idx = COLLECTION_ORDER.indexOf(name);
  return idx === -1 ? 999 : idx;
}

export const state = {
  activePillar: 'design',
  activeCollection: 'All Collections',
  activeCategory: 'all',
  activeSubCategory: 'ALL',
  searchQuery: '',
  activeFrame: 'yao-gold',
  briefItems: [],
  lightboxIndex: 0,
  activeSpecItem: null,
  activeSpecLabel: '',
  activeArtItem: null,
  artLedOn: false,
  apiCatalog: [],
  apiCollections: [],
  apiLoaded: false,
  apiPage: 1,
  apiPageSize: 36,
  uploadedFileName: '',
  uploadedFileUrl: '',
  currentLang: 'en'
};

export function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer = null;
export function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast && document.body) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  if (!toast) return;
  let msgEl = document.getElementById('toastMsg');
  if (!msgEl) {
    msgEl = document.createElement('span');
    msgEl.id = 'toastMsg';
    toast.appendChild(msgEl);
  }
  msgEl.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

export function dispatchWhatsApp(text, phoneNum) {
  const target = phoneNum || CONFIG.primaryWhatsApp;
  const url = 'https://wa.me/' + target + '?text=' + encodeURIComponent(text);
  window.open(url, '_blank', 'noopener');
}

export function copyTextSafely(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(
      () => showToast('Project Brief copied to clipboard.'),
      () => fallbackCopy(text)
    );
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Project Brief copied to clipboard.');
  } catch {
    showToast('Copy unavailable — use Download Brief (.txt).');
  }
  document.body.removeChild(ta);
}

export function downloadBriefTxt(text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Firstline-Interiors-Project-Brief-' + Date.now() + '.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Downloaded Project Brief (.txt).');
}

export function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

export function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

export function closeAllOverlays() {
  ['specModal', 'artModal', 'lightboxModal', 'briefDrawer', 'mobileDrawer'].forEach(closeModal);
}

export function getFirstlineMonogramSVG() {
  return (
    '<svg viewBox="0 0 100 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Firstline Interiors">' +
      '<g>' +
        '<polygon points="8,50 28,42 28,47 8,55" fill="#C29B61"/>' +
        '<polygon points="8,58 28,51 28,56 8,63" fill="#C29B61"/>' +
        '<polygon points="28,42 37,46 37,50 28,47" fill="#9E7B44"/>' +
        '<polygon points="28,51 37,55 37,59 28,56" fill="#9E7B44"/>' +
        '<polygon points="41,34 80,8 80,14 41,39" fill="#C29B61"/>' +
        '<polygon points="41,42 80,20 80,26 41,47" fill="#C29B61"/>' +
        '<polygon points="41,50 80,32 80,38 41,55" fill="#C29B61"/>' +
        '<polygon points="41,58 80,44 80,50 41,63" fill="#C29B61"/>' +
        '<polygon points="80,8 94,20 94,25 80,14" fill="#9E7B44"/>' +
        '<polygon points="80,20 96,34 96,39 80,26" fill="#9E7B44"/>' +
        '<polygon points="80,32 96,46 96,51 80,38" fill="#9E7B44"/>' +
        '<polygon points="80,44 96,57 96,62 80,50" fill="#9E7B44"/>' +
      '</g>' +
    '</svg>'
  );
}

export function mountBrandLogos() {
  document.querySelectorAll('[data-logo-slot]').forEach((slot) => {
    const slotName = slot.getAttribute('data-logo-slot');
    if (slotName === 'hero') {
      slot.innerHTML = getFirstlineMonogramSVG();
      return;
    }
    const useLightBg = slot.getAttribute('data-logo-variant') === 'light';
    const src = useLightBg ? CONFIG.logoLightBgSrc : CONFIG.logoImageSrc;
    if (src && src.trim() !== '') {
      const existingImg = slot.querySelector('img');
      if (existingImg && existingImg.getAttribute('src') === src) return;
      const img = document.createElement('img');
      img.src = src;
      img.alt = CONFIG.companyName + ' Logo';
      img.onerror = () => { slot.innerHTML = getFirstlineMonogramSVG(); };
      slot.innerHTML = '';
      slot.appendChild(img);
    } else {
      slot.innerHTML = getFirstlineMonogramSVG();
    }
  });
}

export function highlightActiveNavLink() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  document.querySelectorAll('.nav-links a').forEach((a) => {
    const href = (a.getAttribute('href') || '').replace(/\/+$/, '') || '/';
    const isMatch =
      href === path ||
      (href === '/collections' && (path === '/catalog' || path === '/catalog.html' || path === '/collections.html')) ||
      (href === '/catalog' && (path === '/collections' || path === '/collections.html' || path === '/catalog.html')) ||
      (href !== '/' && path.startsWith(href));
    if (isMatch) {
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'page');
    } else {
      a.classList.remove('is-active');
      a.removeAttribute('aria-current');
    }
  });
}

let elRevealObserver = null;
export function initElementisMotion() {
  const targets = document.querySelectorAll(
    '.ed-manifesto-copy, .ed-manifesto-media, .ed-plate, ' +
    '.ed-closing-inner, .studio-philosophy-left, ' +
    '.studio-philosophy-right, ' +
    '.el-story-label, .el-statement, .el-story-copy, .el-media-card, ' +
    '.el-half-copy, .el-pillars-lead, .el-pillar-row, .el-pillars-visuals .img-box, ' +
    '.el-inquiry-media, .el-inquiry-body, .section-head, .hc-card, .prod-card, ' +
    '.sku-card, .look-card, .est-panel, .est-output, .desk-card, .form-card'
  );
  if (!targets.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  if (!elRevealObserver) {
    elRevealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            elRevealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px 80px 0px' }
    );
  }

  targets.forEach((el, idx) => {
    if (el.hasAttribute('data-motion-reveal') || el.classList.contains('el-reveal')) return;
    el.classList.add('el-reveal');
    if (el.matches('.el-media-card, .el-pillars-visuals .img-box, .look-card')) {
      el.classList.add('el-reveal-media');
    }
    el.style.setProperty('--reveal-delay', ((idx % 4) * 55) + 'ms');
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.15) {
      el.classList.add('is-revealed');
    } else {
      elRevealObserver.observe(el);
    }
  });

  window.setTimeout(() => {
    targets.forEach((el) => {
      if (!el.classList.contains('is-revealed')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.35) {
          el.classList.add('is-revealed');
        }
      }
    });
  }, 1200);
}
