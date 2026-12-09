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
  logoImageSrc: '/img/firstline-logo-white.png'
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
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toastMsg');
  if (!toast || !msgEl) return;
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
    '<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Firstline Interiors FI Monogram">' +
      '<rect width="100" height="100" rx="8" fill="#1A1918"/>' +
      '<rect x="10" y="10" width="9" height="80" fill="#C29B61"/>' +
      '<rect x="10" y="10" width="64" height="9" fill="#C29B61"/>' +
      '<rect x="81" y="10" width="9" height="9" fill="#C29B61"/>' +
      '<rect x="81" y="26" width="9" height="64" fill="#C29B61"/>' +
      '<rect x="43" y="81" width="47" height="9" fill="#C29B61"/>' +
      '<rect x="26" y="26" width="32" height="9" fill="#C29B61"/>' +
      '<rect x="26" y="26" width="9" height="26" fill="#C29B61"/>' +
      '<rect x="10" y="43" width="48" height="9" fill="#C29B61"/>' +
      '<rect x="26" y="58" width="9" height="32" fill="#C29B61"/>' +
      '<rect x="65" y="26" width="9" height="48" fill="#C29B61"/>' +
      '<rect x="43" y="65" width="31" height="9" fill="#C29B61"/>' +
    '</svg>'
  );
}

export function mountBrandLogos() {
  document.querySelectorAll('[data-logo-slot]').forEach((slot) => {
    if (CONFIG.logoImageSrc && CONFIG.logoImageSrc.trim() !== '') {
      const existingImg = slot.querySelector('img');
      if (existingImg && existingImg.getAttribute('src') === CONFIG.logoImageSrc) return;
      const img = document.createElement('img');
      img.src = CONFIG.logoImageSrc;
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
    '.ed-manifesto-copy, .ed-manifesto-media, .ed-discipline-row, .ed-plate, ' +
    '.ed-sector-item, .ed-closing-inner, .studio-philosophy-left, ' +
    '.studio-philosophy-right, .studio-qa-card, .studio-sector-row, ' +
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
    if (el.classList.contains('el-reveal')) return;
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
