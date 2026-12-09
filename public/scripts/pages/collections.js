import { fetchCatalog } from '../core/api-client.js';
import { addBriefItem, isInBrief, onBriefChange } from '../core/brief-store.js';
import {
  closeModal,
  dispatchWhatsApp,
  esc,
  initElementisMotion,
  openModal,
  showToast,
  state
} from '../core/shared.js';
import { CATALOGUES } from './collections-data.js';

function getArtworkSVG(kind) {
  if (kind === 'obsidian') {
    return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ob" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#292826"/><stop offset="100%" stop-color="#0D0C0B"/></linearGradient></defs><rect width="180" height="240" fill="url(#ob)"/><path d="M18 190 Q74 126 164 56" stroke="#C29B61" stroke-width="2.2" fill="none"/><path d="M24 210 Q86 150 162 96" stroke="#E8CA8C" stroke-width="1" opacity="0.55" fill="none"/><circle cx="130" cy="60" r="20" fill="none" stroke="#C29B61" stroke-width="1.2"/></svg>';
  }
  if (kind === 'horizon') {
    return '<svg viewBox="0 0 180 240" width="100%" height="240" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#F3EFE6"/><rect x="16" y="18" width="148" height="108" fill="#D5C8B2"/><circle cx="90" cy="72" r="28" fill="#A65A3E"/><path d="M16 146 L164 146 M16 170 L132 170 M16 194 L104 194" stroke="#1A1918" stroke-width="2.6"/></svg>';
  }
  if (kind === 'botanical') {
    return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#EAE6DC"/><path d="M90 218 L90 50" stroke="#2B3530" stroke-width="2.4"/><path d="M90 156 C52 146 38 112 52 88 C74 96 88 124 90 156 Z" fill="#30493D"/><path d="M90 124 C128 114 142 80 128 56 C106 64 92 92 90 124 Z" fill="#C29B61"/><circle cx="90" cy="40" r="10" fill="#2B3530"/></svg>';
  }
  return '<svg viewBox="0 0 180 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="240" fill="#F6F3EC"/><rect x="26" y="24" width="60" height="86" fill="#2B3530"/><rect x="94" y="64" width="60" height="86" fill="#C29B61"/><rect x="44" y="130" width="76" height="86" fill="#30493D" opacity="0.88"/><circle cx="122" cy="48" r="16" fill="#1A1918"/></svg>';
}

function renderCatalogueTabs() {
  const tabsEl = document.getElementById('catTabs');
  const collBar = document.getElementById('catCollectionsBar');
  if (!tabsEl) return;

  if (state.apiLoaded) {
    if (collBar) {
      const totalCount = state.apiCatalog.length;
      let barHtml =
        '<button type="button" class="cat-coll-btn ' + (state.activeCollection === 'All Collections' ? 'active' : '') + '" data-api-coll="All Collections">' +
          '<span>All Collections</span>' +
          '<span class="cat-coll-count">' + totalCount.toLocaleString('en-KE') + '</span>' +
        '</button>';

      state.apiCollections.forEach((coll) => {
        const active = state.activeCollection === coll.name;
        barHtml +=
          '<button type="button" class="cat-coll-btn ' + (active ? 'active' : '') + '" data-api-coll="' + esc(coll.name) + '">' +
            '<span>' + esc(coll.name) + '</span>' +
            '<span class="cat-coll-count">' + coll.count.toLocaleString('en-KE') + '</span>' +
          '</button>';
      });
      collBar.innerHTML = barHtml;
      collBar.hidden = false;
    }

    const activeItems = state.activeCollection === 'All Collections'
      ? state.apiCatalog
      : state.apiCatalog.filter((r) => r.collection === state.activeCollection);

    const catCounts = new Map();
    activeItems.forEach((r) => {
      const c = r.category || 'General';
      catCounts.set(c, (catCounts.get(c) || 0) + 1);
    });
    const cats = Array.from(catCounts.entries());

    if (state.activeCategory !== 'all' && !catCounts.has(state.activeCategory)) {
      state.activeCategory = 'all';
    }

    let html =
      '<button type="button" class="cat-tab ' + (state.activeCategory === 'all' ? 'active' : '') + '" data-cat-tab="all" role="tab">' +
        '<div class="cat-tab-meta"><span class="cat-tab-num">ALL</span><span class="cat-tab-pg">' + activeItems.length.toLocaleString('en-KE') + ' SKUs</span></div>' +
        '<strong>All ' + esc(state.activeCollection === 'All Collections' ? 'Catalog' : state.activeCollection) + '</strong>' +
      '</button>';

    cats.forEach(([catName, count], idx) => {
      const active = state.activeCategory === catName;
      html +=
        '<button type="button" class="cat-tab ' + (active ? 'active' : '') + '" data-cat-tab="' + esc(catName) + '" role="tab">' +
          '<div class="cat-tab-meta"><span class="cat-tab-num">' + String(idx + 1).padStart(2, '0') + '</span><span class="cat-tab-pg">' + count.toLocaleString('en-KE') + ' SKUs</span></div>' +
          '<strong>' + esc(catName) + '</strong>' +
        '</button>';
    });
    tabsEl.innerHTML = html;
    return;
  }

  if (collBar) collBar.hidden = true;
  let html =
    '<button type="button" class="cat-tab ' + (state.activeCategory === 'all' ? 'active' : '') + '" data-cat-tab="all" role="tab">' +
      '<div class="cat-tab-meta"><span class="cat-tab-num">00</span><span class="cat-tab-pg">685+ Pgs</span></div>' +
      '<strong>All 9 Collections</strong>' +
    '</button>';

  CATALOGUES.forEach((cat) => {
    const active = state.activeCategory === cat.id;
    html +=
      '<button type="button" class="cat-tab ' + (active ? 'active' : '') + '" data-cat-tab="' + esc(cat.id) + '" role="tab">' +
        '<div class="cat-tab-meta"><span class="cat-tab-num">' + esc(cat.num) + '</span><span class="cat-tab-pg">' + esc(cat.pages) + '</span></div>' +
        '<strong>' + esc(cat.shortTitle) + '</strong>' +
      '</button>';
  });
  tabsEl.innerHTML = html;
}

function renderActiveCatalogue() {
  const subBar = document.getElementById('catSubFilters');
  const specMount = document.getElementById('catSpecifierMount');
  const grid = document.getElementById('catGrid');
  const countEl = document.getElementById('catCountLabel');
  const clearBtn = document.getElementById('catClearSearch');
  const pagEl = document.getElementById('catPagination');
  if (!grid) return;

  if (clearBtn) clearBtn.style.display = state.searchQuery ? 'inline-flex' : 'none';
  const q = state.searchQuery.trim().toLowerCase();

  if (state.apiLoaded) {
    if (subBar) subBar.innerHTML = '';
    if (specMount) specMount.innerHTML = '';

    const filtered = state.apiCatalog.filter((row) => {
      if (state.activeCollection !== 'All Collections' && row.collection !== state.activeCollection) return false;
      if (state.activeCategory !== 'all' && row.category !== state.activeCategory) return false;
      if (q) {
        const hay = [row.sku_code, row.collection, row.category, row.name, row.description, row.badge].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / state.apiPageSize));
    if (state.apiPage > totalPages) state.apiPage = totalPages;
    if (state.apiPage < 1) state.apiPage = 1;

    const start = (state.apiPage - 1) * state.apiPageSize;
    const pageRows = filtered.slice(start, start + state.apiPageSize);

    if (countEl) {
      countEl.textContent = filtered.length === 0
        ? 'Showing 0 items'
        : 'Showing ' + (start + 1) + '–' + (start + pageRows.length) + ' of ' + filtered.length.toLocaleString('en-KE') + ' catalog SKUs';
    }

    if (filtered.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1; padding:42px; text-align:center; background:var(--surface); border:1px solid var(--border); border-radius:var(--r-md);"><strong>No matching products found.</strong><p style="font-size:0.86rem; color:var(--slate); margin-top:6px;">Clear your search term or switch collection to browse all 7,955+ factory SKUs.</p></div>';
      if (pagEl) pagEl.innerHTML = '';
      return;
    }

    grid.innerHTML = pageRows.map((row) => {
      const idx = state.apiCatalog.indexOf(row);
      const briefLabel = '[' + (row.sku_code || 'SKU') + '] ' + (row.name || '');
      const added = isInBrief(briefLabel);
      const rate = Number(row.unit_price_kes || 0);
      const priceText = rate > 0
        ? 'KES ' + rate.toLocaleString('en-KE') + ' / ' + (row.unit || 'Unit')
        : 'Quote on Brief · ' + (row.unit || 'Unit');
      let tags = [];
      try {
        const parsed = JSON.parse(row.tags_json || '[]');
        if (Array.isArray(parsed)) tags = parsed;
      } catch {}

      return (
        '<article class="prod-card">' +
          '<div class="prod-media img-box">' +
            (row.image_url ? '<img src="' + esc(row.image_url) + '" alt="' + esc(row.name) + '" loading="lazy" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' : '') +
            '<span class="prod-badge">' + esc(row.badge || row.collection || '') + '</span>' +
            '<span class="prod-sku-pill">' + esc(row.sku_code || '') + '</span>' +
          '</div>' +
          '<div class="prod-body">' +
            '<div class="prod-cat-label">' + esc(row.collection || '') + ' · ' + esc(row.category || '') + '</div>' +
            '<h4>' + esc(row.name || '') + '</h4>' +
            '<p>' + esc(row.description || '') + '</p>' +
            '<div class="tag-row">' +
              tags.slice(0, 3).map((t) => '<span class="mini-tag">' + esc(t) + '</span>').join('') +
            '</div>' +
            '<span class="rate-pill ' + (rate > 0 ? 'rate-pill-priced' : '') + '">' + esc(priceText) + '</span>' +
          '</div>' +
          '<div class="prod-actions">' +
            '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-dark') + '" data-toggle-brief="' + esc(briefLabel) + '">' +
              (added ? 'In Brief &#10003;' : '+ Add to Brief') +
            '</button>' +
            '<button type="button" class="btn btn-sm btn-outline" data-open-api-spec="' + idx + '">Spec &amp; Config</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    if (pagEl) {
      if (totalPages <= 1) {
        pagEl.innerHTML = '';
      } else {
        pagEl.innerHTML =
          '<button type="button" class="btn btn-outline btn-sm" id="catPrevPageBtn" ' + (state.apiPage <= 1 ? 'disabled' : '') + '>&larr; Previous</button>' +
          '<span style="font-size:0.82rem; font-weight:600; color:var(--charcoal);">Page ' + state.apiPage + ' of ' + totalPages + '</span>' +
          '<button type="button" class="btn btn-outline btn-sm" id="catNextPageBtn" ' + (state.apiPage >= totalPages ? 'disabled' : '') + '>Next &rarr;</button>';
      }
    }
    return;
  }

  // Fallback static CATALOGUES
  if (pagEl) pagEl.innerHTML = '';
  const activeCat = CATALOGUES.find((c) => c.id === state.activeCategory);

  if (subBar) {
    if (activeCat) {
      const subs = ['ALL', ...Array.from(new Set(activeCat.items.map((i) => i.sub)))];
      if (!subs.includes(state.activeSubCategory)) state.activeSubCategory = 'ALL';
      subBar.innerHTML = subs.map((s) => (
        '<button type="button" class="cat-sub-chip ' + (state.activeSubCategory === s ? 'active' : '') + '" data-sub-chip="' + esc(s) + '">' + esc(s === 'ALL' ? 'All ' + activeCat.shortTitle : s) + '</button>'
      )).join('');
    } else {
      state.activeSubCategory = 'ALL';
      subBar.innerHTML = '';
    }
  }

  if (specMount) {
    if (activeCat && activeCat.isArt) {
      specMount.innerHTML =
        '<div class="frame-bar">' +
          '<div>' +
            '<span class="eyebrow">Live 3000K Aluminum Profile Switcher</span>' +
            '<h3 style="font-size:1.08rem; text-transform:uppercase; margin-top:4px;">Preview Yao Gold, Dazzle Black &amp; Rose Gold Frames</h3>' +
          '</div>' +
          '<div class="frame-switchers">' +
            '<button type="button" class="frame-btn ' + (state.activeFrame === 'yao-gold' ? 'active' : '') + '" data-frame="yao-gold"><span class="swatch-dot" style="background:linear-gradient(135deg,#E8CA8C,#9B7738);"></span><div><strong>Yao Gold</strong><small>Warm Brushed</small></div></button>' +
            '<button type="button" class="frame-btn ' + (state.activeFrame === 'dazzle-black' ? 'active' : '') + '" data-frame="dazzle-black"><span class="swatch-dot" style="background:linear-gradient(135deg,#42403E,#0D0C0C);"></span><div><strong>Dazzle Black</strong><small>Matte Anodized</small></div></button>' +
            '<button type="button" class="frame-btn ' + (state.activeFrame === 'rose-gold' ? 'active' : '') + '" data-frame="rose-gold"><span class="swatch-dot" style="background:linear-gradient(135deg,#ECC4B4,#965D4B);"></span><div><strong>Rose Gold</strong><small>Satin Champagne</small></div></button>' +
          '</div>' +
        '</div>';
    } else if (activeCat && activeCat.specifier) {
      specMount.innerHTML =
        '<div class="quick-spec-bar">' +
          '<div class="quick-spec-title"><strong>' + esc(activeCat.specifier.label) + '</strong><span>Enter an exact code or select a series to add straight into your Project Brief.</span></div>' +
          '<div class="quick-spec-fields">' +
            '<input type="text" id="quickSkuInput" placeholder="' + esc(activeCat.specifier.skuPlaceholder) + '" aria-label="SKU Code" />' +
            '<select id="quickSkuSeries" aria-label="Series Option">' +
              activeCat.specifier.options.map((opt) => '<option value="' + esc(opt) + '">' + esc(opt) + '</option>').join('') +
            '</select>' +
            '<button type="button" class="btn btn-brass btn-sm" id="quickSkuAddBtn">+ Add SKU to Brief</button>' +
          '</div>' +
        '</div>';
    } else {
      specMount.innerHTML = '';
    }
  }

  const matched = [];
  const catsToScan = activeCat ? [activeCat] : CATALOGUES;
  catsToScan.forEach((cat) => {
    cat.items.forEach((item, origIndex) => {
      if (activeCat && state.activeSubCategory !== 'ALL' && item.sub !== state.activeSubCategory) return;
      if (q) {
        const haystack = [item.sku, item.title, item.badge, item.sub, item.desc, cat.shortTitle, ...(item.tags || [])].join(' ').toLowerCase();
        if (!haystack.includes(q)) return;
      }
      matched.push({ cat, item, origIndex });
    });
  });

  if (countEl) {
    countEl.textContent = 'Showing ' + matched.length + (matched.length === 1 ? ' verified technical series' : ' verified technical series');
  }

  if (matched.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; padding:42px; text-align:center; background:var(--surface); border:1px solid var(--border); border-radius:var(--r-md);"><strong>No matching series found.</strong><p style="font-size:0.86rem; color:var(--slate); margin-top:6px;">Clear your search term or switch tabs to browse all 9 collections.</p></div>';
    return;
  }

  grid.innerHTML = matched.map(({ cat, item, origIndex }) => {
    const label = cat.shortTitle + ' — ' + item.title + ' [' + item.sku + ']';
    const added = isInBrief(label);

    if (cat.isArt) {
      return (
        '<article class="prod-card">' +
          '<div class="art-stage" data-open-art="' + esc(item.sku) + '">' +
            '<div class="art-frame frame-' + esc(state.activeFrame) + '"><div class="art-inner">' + getArtworkSVG(item.artKind) + '</div></div>' +
          '</div>' +
          '<div class="prod-body">' +
            '<div class="prod-cat-label">' + esc(cat.num + ' · ' + item.sub) + '</div>' +
            '<h4>' + esc(item.title) + '</h4>' +
            '<p>' + esc(item.desc) + '</p>' +
            '<div class="tag-row"><span class="mini-tag">' + esc(item.sku) + '</span><span class="mini-tag">' + esc(item.badge) + '</span></div>' +
          '</div>' +
          '<div class="prod-actions">' +
            '<button type="button" class="btn btn-sm btn-dark" data-open-art="' + esc(item.sku) + '">Configure + 3000K LED</button>' +
            '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-outline') + '" data-toggle-brief="' + esc(label) + '">' + (added ? '&#10003;' : '+ Brief') + '</button>' +
          '</div>' +
        '</article>'
      );
    }

    return (
      '<article class="prod-card">' +
        '<div class="prod-media img-box">' +
          '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' +
          '<span class="prod-badge">' + esc(item.badge) + '</span>' +
          '<span class="prod-sku-pill">' + esc(item.sku) + '</span>' +
        '</div>' +
        '<div class="prod-body">' +
          '<div class="prod-cat-label">' + esc(cat.num + ' · ' + cat.shortTitle + ' · ' + item.sub) + '</div>' +
          '<h4>' + esc(item.title) + '</h4>' +
          '<p>' + esc(item.desc) + '</p>' +
          '<div class="tag-row">' + (item.tags || []).map((t) => '<span class="mini-tag">' + esc(t) + '</span>').join('') + '</div>' +
        '</div>' +
        '<div class="prod-actions">' +
          '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-dark') + '" data-toggle-brief="' + esc(label) + '">' + (added ? 'In Brief &#10003;' : '+ Add to Brief') + '</button>' +
          '<button type="button" class="btn btn-sm btn-outline" data-open-spec="' + esc(cat.id) + ':' + origIndex + '">Spec &amp; Config</button>' +
        '</div>' +
      '</article>'
    );
  }).join('');
}

function openApiSpecModal(idx) {
  const item = state.apiCatalog[idx];
  if (!item) return;

  state.activeSpecItem = item;
  state.activeSpecLabel = '[' + (item.sku_code || 'SKU') + '] ' + (item.name || '');

  const preview = document.getElementById('specModalPreview');
  preview.classList.remove('dark-stage');
  preview.innerHTML =
    '<div class="img-box" style="width:100%; aspect-ratio:4/3; border-radius:var(--r-md);">' +
      (item.image_url ? '<img src="' + esc(item.image_url) + '" alt="' + esc(item.name) + '" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' : '') +
    '</div>' +
    '<div style="width:100%; margin-top:14px; font-size:0.78rem; color:var(--slate);">' +
      '<strong>SKU:</strong> ' + esc(item.sku_code) + ' &nbsp;|&nbsp; <strong>Collection:</strong> ' + esc(item.collection) +
    '</div>';

  document.getElementById('specModalBadge').textContent = item.collection + ' · ' + item.category;
  document.getElementById('specModalTitle').textContent = item.name;
  document.getElementById('specModalDesc').textContent = item.description || '';
  document.getElementById('specConfigControls').style.display = 'none';

  const rate = Number(item.unit_price_kes || 0);
  const priceLine = rate > 0
    ? 'Indicative Rate: KES ' + rate.toLocaleString('en-KE') + ' / ' + (item.unit || 'Unit')
    : 'Quote on Brief (' + (item.unit || 'Unit') + ')';
  document.getElementById('specModalSummary').textContent = 'Configured Spec: ' + state.activeSpecLabel + ' — ' + priceLine;
  openModal('specModal');
}

function openSpecModal(catId, itemIdx) {
  const cat = CATALOGUES.find((c) => c.id === catId);
  const item = cat && cat.items[itemIdx];
  if (!cat || !item) return;

  state.activeSpecItem = item;
  state.activeSpecLabel = cat.shortTitle + ' — ' + item.title + ' [' + item.sku + ']';

  const preview = document.getElementById('specModalPreview');
  preview.classList.remove('dark-stage');
  preview.innerHTML =
    '<div class="img-box" style="width:100%; aspect-ratio:4/3; border-radius:var(--r-md);">' +
      '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' +
    '</div>' +
    '<div style="width:100%; margin-top:14px; font-size:0.78rem; color:var(--slate);">' +
      '<strong>SKU:</strong> ' + esc(item.sku) + ' &nbsp;|&nbsp; <strong>Collection:</strong> ' + esc(cat.shortTitle) +
    '</div>';

  document.getElementById('specModalBadge').textContent = item.badge;
  document.getElementById('specModalTitle').textContent = item.title;
  document.getElementById('specModalDesc').textContent = item.desc;

  const controls = document.getElementById('specConfigControls');
  controls.style.display = item.configurable ? 'block' : 'none';
  if (item.configurable) {
    const updateCfg = () => {
      const h = document.getElementById('cfgHeight').value;
      const f = document.getElementById('cfgFinish').value;
      const g = document.getElementById('cfgGlass').value;
      state.activeSpecLabel = cat.shortTitle + ' — ' + item.title + ' [' + item.sku + '] (' + h + ', ' + f + ', ' + g + ')';
      document.getElementById('specModalSummary').textContent = 'Configured Spec: ' + state.activeSpecLabel;
    };
    document.getElementById('cfgHeight').onchange = updateCfg;
    document.getElementById('cfgFinish').onchange = updateCfg;
    document.getElementById('cfgGlass').onchange = updateCfg;
    updateCfg();
  } else {
    document.getElementById('specModalSummary').textContent = 'Configured Spec: ' + state.activeSpecLabel;
  }

  openModal('specModal');
}

function updateArtModalPreview() {
  if (!state.activeArtItem) return;
  const preview = document.getElementById('artModalPreview');
  const frameEl = document.getElementById('modalArtFrame');
  if (preview) preview.classList.toggle('dark-stage', state.artLedOn);
  if (frameEl) {
    frameEl.className = 'art-frame frame-' + state.activeFrame + (state.artLedOn ? ' led-glow' : '');
  }
  const size = document.getElementById('artSizeSelect').value;
  const fName = state.activeFrame === 'yao-gold' ? 'Yao Gold' : state.activeFrame === 'dazzle-black' ? 'Dazzle Black' : 'Rose Gold';
  document.getElementById('artModalSummary').textContent =
    state.activeArtItem.title + ' [' + state.activeArtItem.sku + '] — ' + fName + ', ' + size + ', ' + (state.artLedOn ? '3000K LED Backlight ON' : 'Standard Ambient');
}

function openArtModal(sku) {
  const artCat = CATALOGUES.find((c) => c.isArt);
  const item = artCat && artCat.items.find((a) => a.sku === sku);
  if (!item) return;

  state.activeArtItem = item;
  state.artLedOn = false;

  document.getElementById('artModalTitle').textContent = item.title;
  document.getElementById('artModalDesc').textContent = item.desc;
  document.getElementById('artModalInner').innerHTML = getArtworkSVG(item.artKind);
  const led = document.getElementById('artLedToggle');
  if (led) led.checked = false;
  document.querySelectorAll('#artModalFrameBtns .frame-btn').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-modal-frame') === state.activeFrame);
  });

  updateArtModalPreview();
  openModal('artModal');
}

export async function initCollectionsPage() {
  renderCatalogueTabs();
  renderActiveCatalogue();

  onBriefChange(() => renderActiveCatalogue());

  document.addEventListener('click', (e) => {
    const target = e.target;

    const apiCollBtn = target.closest('[data-api-coll]');
    if (apiCollBtn) {
      state.activeCollection = apiCollBtn.getAttribute('data-api-coll');
      state.activeCategory = 'all';
      state.apiPage = 1;
      renderCatalogueTabs();
      renderActiveCatalogue();
      return;
    }

    const catTab = target.closest('[data-cat-tab]');
    if (catTab) {
      state.activeCategory = catTab.getAttribute('data-cat-tab');
      state.activeSubCategory = 'ALL';
      state.apiPage = 1;
      renderCatalogueTabs();
      renderActiveCatalogue();
      return;
    }

    const subChip = target.closest('[data-sub-chip]');
    if (subChip) {
      state.activeSubCategory = subChip.getAttribute('data-sub-chip');
      renderActiveCatalogue();
      return;
    }

    const frameBtn = target.closest('[data-frame]');
    if (frameBtn) {
      state.activeFrame = frameBtn.getAttribute('data-frame');
      renderActiveCatalogue();
      return;
    }

    const modalFrameBtn = target.closest('[data-modal-frame]');
    if (modalFrameBtn) {
      state.activeFrame = modalFrameBtn.getAttribute('data-modal-frame');
      document.querySelectorAll('#artModalFrameBtns .frame-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-modal-frame') === state.activeFrame);
      });
      updateArtModalPreview();
      return;
    }

    const openApiSpecBtn = target.closest('[data-open-api-spec]');
    if (openApiSpecBtn) {
      openApiSpecModal(Number(openApiSpecBtn.getAttribute('data-open-api-spec')));
      return;
    }

    const openSpecBtn = target.closest('[data-open-spec]');
    if (openSpecBtn) {
      const parts = openSpecBtn.getAttribute('data-open-spec').split(':');
      openSpecModal(parts[0], Number(parts[1]));
      return;
    }

    const openArtBtn = target.closest('[data-open-art]');
    if (openArtBtn) {
      openArtModal(openArtBtn.getAttribute('data-open-art'));
      return;
    }

    if (target.id === 'quickSkuAddBtn') {
      const sku = (document.getElementById('quickSkuInput').value || '').trim();
      const series = document.getElementById('quickSkuSeries').value;
      if (!sku) {
        showToast('Enter a SKU / Page code first (e.g., 195-12 or H-406).');
        document.getElementById('quickSkuInput').focus();
        return;
      }
      addBriefItem(series + ' — SKU: ' + sku);
      document.getElementById('quickSkuInput').value = '';
      return;
    }

    if (target.id === 'catPrevPageBtn') {
      state.apiPage = Math.max(1, state.apiPage - 1);
      renderActiveCatalogue();
      const hub = document.getElementById('catalog');
      if (hub) hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (target.id === 'catNextPageBtn') {
      state.apiPage += 1;
      renderActiveCatalogue();
      const hub = document.getElementById('catalog');
      if (hub) hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  const searchInput = document.getElementById('catSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      state.apiPage = 1;
      renderActiveCatalogue();
    });
  }

  const clearBtn = document.getElementById('catClearSearch');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      state.apiPage = 1;
      if (searchInput) searchInput.value = '';
      renderActiveCatalogue();
    });
  }

  const catWaBtn = document.getElementById('catWaSpecBtn');
  if (catWaBtn) {
    catWaBtn.addEventListener('click', () => {
      const activeCat = CATALOGUES.find((c) => c.id === state.activeCategory);
      const colName = state.apiLoaded
        ? state.activeCollection + (state.activeCategory !== 'all' ? ' — ' + state.activeCategory : '')
        : (activeCat ? activeCat.shortTitle : 'All 10 Collections');
      dispatchWhatsApp('Hello Firstline Interiors, please share your white-labeled technical spec sheet for: ' + colName + '.');
    });
  }

  const specAddBtn = document.getElementById('specModalAddBtn');
  if (specAddBtn) {
    specAddBtn.addEventListener('click', () => {
      if (state.activeSpecLabel) addBriefItem(state.activeSpecLabel);
      closeModal('specModal');
    });
  }

  const specWaBtn = document.getElementById('specModalWaBtn');
  if (specWaBtn) {
    specWaBtn.addEventListener('click', () => {
      dispatchWhatsApp('Hello Firstline Interiors, please share the white-labeled spec sheet & quotation for:\n' + (state.activeSpecLabel || 'Selected Catalog Item'));
    });
  }

  const artLed = document.getElementById('artLedToggle');
  if (artLed) {
    artLed.addEventListener('change', (e) => {
      state.artLedOn = e.target.checked;
      updateArtModalPreview();
    });
  }
  const artSize = document.getElementById('artSizeSelect');
  if (artSize) artSize.addEventListener('change', updateArtModalPreview);

  const artAddBtn = document.getElementById('artModalAddBtn');
  if (artAddBtn) {
    artAddBtn.addEventListener('click', () => {
      if (!state.activeArtItem) return;
      const size = document.getElementById('artSizeSelect').value;
      const fName = state.activeFrame === 'yao-gold' ? 'Yao Gold' : state.activeFrame === 'dazzle-black' ? 'Dazzle Black' : 'Rose Gold';
      const label = 'Modern Wall Art — ' + state.activeArtItem.title + ' [' + state.activeArtItem.sku + '] (' + fName + ', ' + size + ', ' + (state.artLedOn ? '3000K LED' : 'Standard') + ')';
      addBriefItem(label);
      closeModal('artModal');
    });
  }

  await fetchCatalog();
  if (state.apiLoaded) {
    renderCatalogueTabs();
    renderActiveCatalogue();
    initElementisMotion();
  }
}
