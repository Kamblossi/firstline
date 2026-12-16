import { fetchCatalog } from '../core/api-client.js';
import { addBriefItem, isInBrief, onBriefChange } from '../core/brief-store.js';
import { t } from '../core/i18n.js';
import { EASE_ARCH, animate, hover, inView, prefersReducedMotion, stagger } from '../core/motion.js';
import {
  COLLECTION_ORDER,
  closeModal,
  dispatchWhatsApp,
  esc,
  openModal,
  showToast,
  state
} from '../core/shared.js';

const COLLECTION_META = [
  {
    name: 'Hospitality & Commercial',
    subCount: 14,
    fallbackImg: '/img/glass-architecture.jpg',
    descKey: 'col.c1.desc',
    defaultDesc: 'Contract furniture, lobby millwork & acoustic commercial finishes'
  },
  {
    name: 'Wall Cladding & Ceilings',
    subCount: 6,
    fallbackImg: '/img/wood-joinery.jpg',
    descKey: 'col.c2.desc',
    defaultDesc: 'Architectural timber slats, fluted panels, acoustic baffles & feature surfaces'
  },
  {
    name: 'Kitchens & Wardrobes',
    subCount: 5,
    fallbackImg: '/img/story-1.jpg',
    descKey: 'col.c3.desc',
    defaultDesc: 'Custom modular cabinetry, walk-in dressing systems & architectural hardware'
  },
  {
    name: 'Porcelain & Tiles',
    subCount: 8,
    fallbackImg: '/img/living-room.jpg',
    descKey: 'col.c4.desc',
    defaultDesc: 'Large-format rectified porcelain slabs, technical floor tiles & glazed wall ceramics'
  },
  {
    name: 'Doors',
    subCount: 7,
    fallbackImg: '/img/architectural-design.jpg',
    descKey: 'col.c5.desc',
    defaultDesc: 'Solid-core architectural timber doors, acoustic-rated assemblies & flush concealed frames'
  },
  {
    name: 'Stone & Slabs',
    subCount: 6,
    fallbackImg: '/img/story-2.jpg',
    descKey: 'col.c6.desc',
    defaultDesc: 'Book-matched Marble, Granite, Quartzite, Travertine, Limestone & Onyx slabs'
  },
  {
    name: 'Sanitary Ware & Bathroom',
    subCount: 9,
    fallbackImg: '/img/living-room.jpg',
    descKey: 'col.c7.desc',
    defaultDesc: 'Architectural basins, concealed cistern systems, freestanding tubs & PVD brassware'
  },
  {
    name: 'Furniture',
    subCount: 21,
    fallbackImg: '/img/story-1.jpg',
    descKey: 'col.c8.desc',
    defaultDesc: 'Residential and contract seating, dining tables, occasional pieces & outdoor collections'
  },
  {
    name: 'Decorative Lighting',
    subCount: 11,
    fallbackImg: '/img/glass-architecture.jpg',
    descKey: 'col.c9.desc',
    defaultDesc: 'Sculptural pendants, architectural chandeliers, wall sconces & hospitality luminaires'
  },
  {
    name: 'Artwork & Wall Decor',
    subCount: 7,
    fallbackImg: '/img/wood-joinery.jpg',
    descKey: 'col.c10.desc',
    defaultDesc: 'Curated large-scale canvases, sculptural reliefs & bespoke wall installations'
  }
];

let currentViewMode = 'overview';

function tr(key, fallback) {
  const val = t(key);
  return val && val !== key ? val : fallback;
}

function updateUrlParams(collection, query) {
  try {
    const url = new URL(window.location.href);
    if (collection && collection !== 'All Collections') {
      url.searchParams.set('collection', collection);
    } else {
      url.searchParams.delete('collection');
    }
    if (query && query.trim()) {
      url.searchParams.set('q', query.trim());
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', url.pathname + url.search);
  } catch {}
}

function setLibraryMode(mode, opts = {}) {
  currentViewMode = mode === 'matrix' ? 'matrix' : 'overview';
  const overviewEl = document.getElementById('collectionOverview');
  const matrixEl = document.getElementById('specMatrix');
  const modeOverviewBtn = document.getElementById('modeOverviewBtn');
  const modeMatrixBtn = document.getElementById('modeMatrixBtn');

  if (overviewEl) overviewEl.hidden = currentViewMode !== 'overview';
  if (matrixEl) matrixEl.hidden = currentViewMode !== 'matrix';

  if (modeOverviewBtn) {
    const active = currentViewMode === 'overview';
    modeOverviewBtn.classList.toggle('is-active', active);
    modeOverviewBtn.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  if (modeMatrixBtn) {
    const active = currentViewMode === 'matrix';
    modeMatrixBtn.classList.toggle('is-active', active);
    modeMatrixBtn.setAttribute('aria-selected', active ? 'true' : 'false');
  }

  if (currentViewMode === 'overview') {
    if (!opts.keepParams) updateUrlParams('', '');
    renderCollectionOverview();
    if (!prefersReducedMotion() && overviewEl && opts.animateView !== false) {
      animate(overviewEl, { y: [14, 0], opacity: [0, 1] }, { duration: 0.32, ease: EASE_ARCH });
    }
  } else {
    renderCatalogueTabs();
    renderActiveCatalogue();
    if (!prefersReducedMotion() && matrixEl && opts.animateView !== false) {
      animate(matrixEl, { y: [14, 0], opacity: [0, 1] }, { duration: 0.32, ease: EASE_ARCH });
    }
  }
}

function getCollectionSampleImage(collName, fallbackImg) {
  if (!state.apiLoaded || !Array.isArray(state.apiCatalog)) return fallbackImg;
  const match = state.apiCatalog.find((row) => row.collection === collName && row.image_url);
  return (match && match.image_url) ? match.image_url : fallbackImg;
}

function getCollectionStats(collName, defaultSubCount) {
  if (!state.apiLoaded) {
    return { skuCount: null, subCount: defaultSubCount };
  }
  const found = state.apiCollections.find((c) => c.name === collName);
  const items = state.apiCatalog.filter((r) => r.collection === collName);
  const subSet = new Set(items.map((r) => r.category).filter(Boolean));
  return {
    skuCount: found ? found.count : items.length,
    subCount: subSet.size > 0 ? subSet.size : defaultSubCount
  };
}

function renderCollectionOverview() {
  const grid = document.getElementById('collectionOverviewGrid');
  if (!grid) return;

  const inspectText = tr('col.inspectCollection', 'Inspect Collection Specifications →');
  const subLabel = tr('col.subCategories', 'sub-categories');

  grid.innerHTML = COLLECTION_META.map((meta, idx) => {
    const stats = getCollectionStats(meta.name, meta.subCount);
    const thumb = getCollectionSampleImage(meta.name, meta.fallbackImg);
    const skuBadge = stats.skuCount !== null ? stats.skuCount.toLocaleString('en-KE') + ' SKUs' : '';

    return (
      '<article class="col-plate" data-open-collection="' + esc(meta.name) + '" tabindex="0" role="button" aria-label="' + esc(meta.name) + '">' +
        '<div class="col-plate-media">' +
          '<img src="' + esc(thumb) + '" alt="' + esc(meta.name) + '" loading="lazy" onerror="this.src=\'' + esc(meta.fallbackImg) + '\'; this.onerror=null;" />' +
          '<span class="col-plate-index">' + String(idx + 1).padStart(2, '0') + ' / 10</span>' +
        '</div>' +
        '<div class="col-plate-body">' +
          '<div class="col-plate-meta">' +
            '<span>' + esc(stats.subCount + ' ' + subLabel) + '</span>' +
            (skuBadge ? '<span>' + esc(skuBadge) + '</span>' : '') +
          '</div>' +
          '<h2 class="col-plate-title">' + esc(meta.name) + '</h2>' +
          '<p class="col-plate-desc">' + esc(tr(meta.descKey, meta.defaultDesc)) + '</p>' +
          '<span class="col-plate-action">' + esc(inspectText) + '</span>' +
        '</div>' +
      '</article>'
    );
  }).join('');

  if (!prefersReducedMotion()) {
    const plates = Array.from(grid.querySelectorAll('.col-plate'));
    plates.forEach((p) => {
      p.style.opacity = '0';
      p.style.transform = 'translateY(20px)';
      const img = p.querySelector('.col-plate-media img');
      if (img) {
        hover(p, () => {
          animate(img, { scale: 1.035 }, { duration: 0.55, ease: EASE_ARCH });
          return () => animate(img, { scale: 1 }, { duration: 0.55, ease: EASE_ARCH });
        });
      }
    });
    inView(grid, () => {
      animate(plates, { y: [20, 0], opacity: [0, 1] }, { delay: stagger(0.06), duration: 0.55, ease: EASE_ARCH });
    }, { margin: '-8% 0px' });
  }
}

function renderCatalogueTabs() {
  const tabsEl = document.getElementById('catTabsScroll');
  const collBar = document.getElementById('catCollectionsBar');
  if (!tabsEl) return;

  if (!state.apiLoaded) {
    if (collBar) {
      let barHtml =
        '<button type="button" class="cat-coll-btn ' + (state.activeCollection === 'All Collections' ? 'active' : '') + '" data-api-coll="All Collections">' +
          '<span>All Collections</span>' +
        '</button>';
      COLLECTION_ORDER.forEach((name) => {
        barHtml +=
          '<button type="button" class="cat-coll-btn ' + (state.activeCollection === name ? 'active' : '') + '" data-api-coll="' + esc(name) + '">' +
            '<span>' + esc(name) + '</span>' +
          '</button>';
      });
      collBar.innerHTML = barHtml;
      collBar.hidden = false;
    }
    tabsEl.innerHTML = '';
    return;
  }

  if (collBar) {
    const totalCount = state.apiCatalog.length;
    let barHtml =
      '<button type="button" class="cat-coll-btn ' + (state.activeCollection === 'All Collections' ? 'active' : '') + '" data-api-coll="All Collections">' +
        '<span>' + esc(tr('col.allCollections', 'All Collections')) + '</span>' +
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
      '<div class="cat-tab-meta"><span class="cat-tab-num">ALL</span><span class="cat-tab-pg">' + activeItems.length.toLocaleString('en-KE') + '</span></div>' +
      '<strong>' + esc(tr('col.allCategories', 'All Categories')) + '</strong>' +
    '</button>';

  cats.forEach(([catName, count], idx) => {
    const active = state.activeCategory === catName;
    html +=
      '<button type="button" class="cat-tab ' + (active ? 'active' : '') + '" data-cat-tab="' + esc(catName) + '" role="tab">' +
        '<div class="cat-tab-meta"><span class="cat-tab-num">' + String(idx + 1).padStart(2, '0') + '</span><span class="cat-tab-pg">' + count.toLocaleString('en-KE') + '</span></div>' +
        '<strong>' + esc(catName) + '</strong>' +
      '</button>';
  });
  tabsEl.innerHTML = html;
}

function renderActiveCatalogue() {
  const stage = document.getElementById('catalogStage');
  const countEl = document.getElementById('catActiveMeta');
  const clearBtn = document.getElementById('catClearSearch');
  if (!stage) return;

  if (clearBtn) clearBtn.style.display = state.searchQuery ? 'inline-flex' : 'none';
  const q = state.searchQuery.trim().toLowerCase();

  if (!state.apiLoaded) {
    if (countEl) countEl.textContent = 'Loading architectural specifications...';
    stage.innerHTML = '<div style="padding:48px; text-align:center; border:1px solid var(--border); background:#fff;">Loading specification library...</div>';
    return;
  }

  const filtered = state.apiCatalog.filter((row) => {
    if (state.activeCollection !== 'All Collections' && row.collection !== state.activeCollection) return false;
    if (state.activeCategory !== 'all' && row.category !== state.activeCategory) return false;
    if (q) {
      const hay = [row.sku_code, row.collection, row.category, row.name, row.description, row.badge].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const batchSize = state.apiPageSize || 36;
  const totalPages = Math.max(1, Math.ceil(filtered.length / batchSize));
  if (state.apiPage > totalPages) state.apiPage = totalPages;
  if (state.apiPage < 1) state.apiPage = 1;

  const end = state.apiPage * batchSize;
  const pageRows = filtered.slice(0, end);

  if (countEl) {
    countEl.textContent = filtered.length === 0
      ? '0 specifications matched'
      : 'Showing 1–' + pageRows.length + ' of ' + filtered.length.toLocaleString('en-KE') + ' specifications';
  }

  if (filtered.length === 0) {
    stage.innerHTML =
      '<div style="padding:48px; text-align:center; background:#fff; border:1px solid var(--border);">' +
        '<strong>No matching specifications found.</strong>' +
        '<p style="font-size:0.86rem; color:var(--slate); margin-top:8px;">Clear your search query or switch collections to inspect all specifications.</p>' +
      '</div>';
    return;
  }

  const rateOnReq = tr('col.rateOnRequest', 'Rate on Request');
  const inspectLabel = tr('col.inspectSpec', 'Inspect Spec');
  const addLabel = tr('col.addToSchedule', '+ Add to Schedule');
  const addedLabel = tr('col.inSchedule', 'Scheduled ✓');

  const cardsHtml = pageRows.map((row) => {
    const idx = state.apiCatalog.indexOf(row);
    const briefLabel = '[' + (row.sku_code || 'SKU') + '] ' + (row.name || '');
    const added = isInBrief(briefLabel);
    const rate = Number(row.unit_price_kes || 0);
    const priceText = rate > 0
      ? 'KES ' + rate.toLocaleString('en-KE') + ' / ' + (row.unit || 'Unit')
      : rateOnReq;

    return (
      '<article class="prod-card">' +
        '<div class="prod-media img-box">' +
          (row.image_url ? '<img src="' + esc(row.image_url) + '" alt="' + esc(row.name) + '" loading="lazy" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' : '') +
          '<span class="prod-sku-pill">' + esc(row.sku_code || '') + '</span>' +
        '</div>' +
        '<div class="prod-body">' +
          '<div class="prod-cat-label">' + esc(row.collection || '') + ' · ' + esc(row.category || '') + '</div>' +
          '<h4>' + esc(row.name || '') + '</h4>' +
          '<p>' + esc(row.description || '') + '</p>' +
          '<div class="prod-rate">' + esc(priceText) + '</div>' +
        '</div>' +
        '<div class="prod-actions">' +
          '<button type="button" class="btn btn-sm btn-outline" data-open-api-spec="' + idx + '">' + esc(inspectLabel) + '</button>' +
          '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-primary') + '" data-toggle-brief="' + esc(briefLabel) + '">' +
            esc(added ? addedLabel : addLabel) +
          '</button>' +
        '</div>' +
      '</article>'
    );
  }).join('');

  const remaining = filtered.length - pageRows.length;
  const loadMoreHtml = remaining > 0
    ? '<div class="cat-pagination">' +
        '<button type="button" class="btn btn-outline" id="catLoadMoreBtn">' +
          esc(tr('col.loadMore', 'Load More Specifications')) + ' (' + Math.min(batchSize, remaining) + ' of ' + remaining.toLocaleString('en-KE') + ' remaining)' +
        '</button>' +
      '</div>'
    : '';

  stage.innerHTML = '<div class="catalog-grid-4">' + cardsHtml + '</div>' + loadMoreHtml;

  if (!prefersReducedMotion()) {
    const renderedCards = Array.from(stage.querySelectorAll('.prod-card'));
    const animateBatch = renderedCards.slice(Math.max(0, end - batchSize));
    if (animateBatch.length > 0) {
      animate(
        animateBatch,
        { opacity: [0, 1], y: [14, 0] },
        { delay: stagger(0.025, { from: 'first' }), duration: 0.35, ease: EASE_ARCH }
      );
    }
  }
}

function openApiSpecModal(idx) {
  const item = state.apiCatalog[idx];
  if (!item) return;

  state.activeSpecItem = item;
  state.activeSpecLabel = '[' + (item.sku_code || 'SKU') + '] ' + (item.name || '');

  const imgEl = document.getElementById('specModalImg');
  if (imgEl) {
    imgEl.style.opacity = '1';
    imgEl.src = item.image_url || '/img/architectural-design.jpg';
    imgEl.alt = item.name || 'Specification preview';
  }

  const badgeEl = document.getElementById('specModalBadge');
  const titleEl = document.getElementById('specModalTitle');
  const descEl = document.getElementById('specModalDesc');
  const tColl = document.getElementById('specTableCollection');
  const tCat = document.getElementById('specTableCategory');
  const tSku = document.getElementById('specTableSku');
  const tRate = document.getElementById('specTableRate');
  const qtyEl = document.getElementById('specModalQty');
  const customEl = document.getElementById('specCustomSku');

  if (badgeEl) badgeEl.textContent = tr('col.modal.kicker', 'Architectural Tear-Sheet');
  if (titleEl) titleEl.textContent = item.name || '';
  if (descEl) descEl.textContent = item.description || '';
  if (tColl) tColl.textContent = item.collection || '-';
  if (tCat) tCat.textContent = item.category || '-';
  if (tSku) tSku.textContent = item.sku_code || '-';

  const rate = Number(item.unit_price_kes || 0);
  if (tRate) {
    tRate.textContent = rate > 0
      ? 'KES ' + rate.toLocaleString('en-KE') + ' / ' + (item.unit || 'Unit')
      : tr('col.rateOnRequest', 'Rate on Request');
  }
  if (qtyEl) qtyEl.value = '1';
  if (customEl) customEl.value = '';

  const artControls = document.getElementById('specArtControls');
  const frameEl = document.querySelector('#specModalPreview .spec-tear-frame');
  const ledToggle = document.getElementById('specLedToggle');
  const isArtwork = (item.collection || '').toLowerCase().includes('art');
  if (artControls) {
    artControls.hidden = !isArtwork;
  }
  if (frameEl) {
    frameEl.classList.remove('frame-yao-gold', 'frame-dazzle-black', 'frame-rose-gold', 'has-led-3000k');
    if (isArtwork) {
      state.activeFrame = 'yao-gold';
      state.artLedOn = false;
      frameEl.classList.add('frame-yao-gold');
      if (ledToggle) ledToggle.checked = false;
      document.querySelectorAll('#specFrameGroup [data-spec-frame]').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-spec-frame') === 'yao-gold');
      });
    }
  }

  openModal('specModal');
  if (!prefersReducedMotion()) {
    const modalBackdrop = document.getElementById('specModal');
    const modalBox = modalBackdrop && modalBackdrop.querySelector('.modal-box');
    if (modalBackdrop) animate(modalBackdrop, { opacity: [0, 1] }, { duration: 0.22, ease: EASE_ARCH });
    if (modalBox) animate(modalBox, { y: [18, 0], opacity: [0, 1] }, { duration: 0.35, ease: EASE_ARCH });
  }
}

export async function initCollectionsPage() {
  let initialCollection = '';
  let initialQuery = '';
  try {
    const params = new URLSearchParams(window.location.search);
    initialCollection = (params.get('collection') || '').trim();
    initialQuery = (params.get('q') || '').trim();
  } catch {}

  if (initialCollection) state.activeCollection = initialCollection;
  if (initialQuery) state.searchQuery = initialQuery;

  const searchInput = document.getElementById('catSearchInput');
  if (searchInput && initialQuery) {
    searchInput.value = initialQuery;
  }

  const startInMatrix = Boolean(initialCollection || initialQuery);
  setLibraryMode(startInMatrix ? 'matrix' : 'overview', { keepParams: true, animateView: false });

  onBriefChange(() => {
    if (currentViewMode === 'matrix') renderActiveCatalogue();
  });

  document.addEventListener('click', (e) => {
    const target = e.target;

    const plate = target.closest('[data-open-collection]');
    if (plate) {
      const collName = plate.getAttribute('data-open-collection');
      state.activeCollection = collName;
      state.activeCategory = 'all';
      state.apiPage = 1;
      updateUrlParams(collName, state.searchQuery);
      setLibraryMode('matrix', { keepParams: true });
      const rail = document.getElementById('specMatrix');
      if (rail) rail.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const modeBtn = target.closest('[data-col-mode]');
    if (modeBtn) {
      const mode = modeBtn.getAttribute('data-col-mode');
      if (mode === 'matrix' && !state.activeCollection) {
        state.activeCollection = 'All Collections';
      }
      setLibraryMode(mode);
      return;
    }

    const apiCollBtn = target.closest('[data-api-coll]');
    if (apiCollBtn) {
      state.activeCollection = apiCollBtn.getAttribute('data-api-coll');
      state.activeCategory = 'all';
      state.apiPage = 1;
      updateUrlParams(state.activeCollection, state.searchQuery);
      renderCatalogueTabs();
      renderActiveCatalogue();
      return;
    }

    const catTab = target.closest('[data-cat-tab]');
    if (catTab) {
      state.activeCategory = catTab.getAttribute('data-cat-tab');
      state.apiPage = 1;
      renderCatalogueTabs();
      renderActiveCatalogue();
      return;
    }

    const loadMoreBtn = target.closest('#catLoadMoreBtn');
    if (loadMoreBtn) {
      state.apiPage += 1;
      renderActiveCatalogue();
      return;
    }

    const apiSpecBtn = target.closest('[data-open-api-spec]');
    if (apiSpecBtn) {
      openApiSpecModal(Number(apiSpecBtn.getAttribute('data-open-api-spec')));
    }
  });

  const backBtn = document.getElementById('backToOverviewBtn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      state.activeCollection = 'All Collections';
      state.activeCategory = 'all';
      state.apiPage = 1;
      setLibraryMode('overview');
    });
  }

  const enterFullBtn = document.getElementById('enterFullMatrixBtn');
  if (enterFullBtn) {
    enterFullBtn.addEventListener('click', () => {
      state.activeCollection = 'All Collections';
      state.activeCategory = 'all';
      state.apiPage = 1;
      setLibraryMode('matrix');
      const rail = document.getElementById('specMatrix');
      if (rail) rail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      state.apiPage = 1;
      updateUrlParams(state.activeCollection, state.searchQuery);
      renderActiveCatalogue();
    });
  }

  const clearBtn = document.getElementById('catClearSearch');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      if (searchInput) searchInput.value = '';
      state.apiPage = 1;
      updateUrlParams(state.activeCollection, '');
      renderActiveCatalogue();
    });
  }

  const specAddBtn = document.getElementById('specModalAddBtn');
  if (specAddBtn) {
    specAddBtn.addEventListener('click', () => {
      const qty = Math.max(1, Number((document.getElementById('specModalQty') && document.getElementById('specModalQty').value) || 1));
      const customNote = (document.getElementById('specCustomSku') && document.getElementById('specCustomSku').value.trim()) || '';
      const artControls = document.getElementById('specArtControls');
      const artSuffix = artControls && !artControls.hidden
        ? ' [Frame: ' + state.activeFrame + (state.artLedOn ? ' + 3000K LED' : '') + ']'
        : '';
      const qtySuffix = qty > 1 ? ' × ' + qty : '';
      const noteSuffix = customNote ? ' (' + customNote + ')' : '';
      const label = (state.activeSpecLabel || 'Architectural Specification') + artSuffix + qtySuffix + noteSuffix;
      addBriefItem(label);
      closeModal('specModal');
    });
  }

  const specFrameGroup = document.getElementById('specFrameGroup');
  if (specFrameGroup) {
    specFrameGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-spec-frame]');
      if (!btn) return;
      state.activeFrame = btn.getAttribute('data-spec-frame');
      specFrameGroup.querySelectorAll('[data-spec-frame]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const frameEl = document.querySelector('#specModalPreview .spec-tear-frame');
      if (frameEl) {
        frameEl.classList.remove('frame-yao-gold', 'frame-dazzle-black', 'frame-rose-gold');
        frameEl.classList.add('frame-' + state.activeFrame);
      }
    });
  }

  const specLedToggle = document.getElementById('specLedToggle');
  if (specLedToggle) {
    specLedToggle.addEventListener('change', () => {
      state.artLedOn = Boolean(specLedToggle.checked);
      const frameEl = document.querySelector('#specModalPreview .spec-tear-frame');
      if (frameEl) frameEl.classList.toggle('has-led-3000k', state.artLedOn);
    });
  }

  const specWaBtn = document.getElementById('specModalWaBtn');
  if (specWaBtn) {
    specWaBtn.addEventListener('click', () => {
      dispatchWhatsApp(
        '*FIRSTLINE INTERIORS — SPECIFICATION TEAR-SHEET REQUEST*\nSpecification: ' +
        (state.activeSpecLabel || 'Direct Factory Collection') +
        '\nPlease provide trade availability and project pricing.'
      );
    });
  }

  const catWaBtn = document.getElementById('catWaSpecBtn');
  if (catWaBtn) {
    catWaBtn.addEventListener('click', () => {
      dispatchWhatsApp(
        '*FIRSTLINE INTERIORS — COLLECTION SPECIFICATION REQUEST*\nCollection: ' +
        state.activeCollection +
        '\nPlease share factory availability and BOQ pricing.'
      );
    });
  }

  const loaded = await fetchCatalog();
  if (loaded) {
    if (currentViewMode === 'overview') {
      renderCollectionOverview();
    } else {
      renderCatalogueTabs();
      renderActiveCatalogue();
    }
  } else {
    showToast('Unable to load live specification catalog.');
  }
}
