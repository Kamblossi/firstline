import { fetchCatalog } from '../core/api-client.js';
import { addBriefItem, isInBrief } from '../core/brief-store.js';
import { EASE_ARCH, animate, inView, prefersReducedMotion, stagger } from '../core/motion.js';
import { COLLECTION_ORDER, closeModal, dispatchWhatsApp, esc, initElementisMotion, openModal, showToast, state } from '../core/shared.js';
import { CANVAS_ARTWORKS, CANVAS_COLLECTIONS, CANVAS_LOOKBOOK, CANVAS_PILLARS } from './canvas-catalog-data.js';

function initBrandIntroPreloader() {
  const curtain = document.getElementById('elBrandIntro');
  const subInner = document.getElementById('elBrandIntroSub');
  const strokes = curtain ? Array.from(curtain.querySelectorAll('.el-wm-stroke')) : [];
  if (!curtain) {
    document.documentElement.classList.remove('el-intro-pending');
    return;
  }
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    curtain.classList.add('is-done');
    document.documentElement.classList.remove('el-intro-pending');
    return;
  }

  strokes.forEach((path, idx) => {
    const delay = 350 + idx * 42;
    if (typeof path.animate === 'function') {
      path.animate(
        [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { duration: 340, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
    } else {
      path.style.strokeDashoffset = '0';
    }
  });

  if (subInner && typeof subInner.animate === 'function') {
    subInner.animate(
      [
        { transform: 'translateY(115%)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 }
      ],
      { duration: 550, delay: 850, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
  } else if (subInner) {
    subInner.style.transform = 'translateY(0)';
    subInner.style.opacity = '1';
  }

  window.setTimeout(() => {
    curtain.classList.add('is-inverted');
  }, 1550);

  strokes.forEach((path, idx) => {
    const delay = 2250 + idx * 28;
    if (typeof path.animate === 'function') {
      path.animate(
        [{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }],
        { duration: 280, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
    }
  });
  if (subInner && typeof subInner.animate === 'function') {
    subInner.animate(
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(-115%)', opacity: 0 }
      ],
      { duration: 520, delay: 2250, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
  }

  window.setTimeout(() => {
    curtain.classList.add('is-leaving');
  }, 3050);

  window.setTimeout(() => {
    document.documentElement.classList.remove('el-intro-pending');
  }, 3150);

  window.setTimeout(() => {
    curtain.classList.add('is-done');
  }, 3680);
}

function initPillarStage() {
  const tabsEl = document.getElementById('pillarTabs');
  const panelEl = document.getElementById('pillarStagePanel');
  if (!tabsEl || !panelEl) return;

  function renderPillar(key) {
    const p = CANVAS_PILLARS[key] || CANVAS_PILLARS.design;
    state.activePillar = key;

    tabsEl.querySelectorAll('[data-pillar]').forEach((btn) => {
      const active = btn.getAttribute('data-pillar') === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    panelEl.innerHTML =
      '<div class="corp-pillar-stage-media img-box">' +
        '<img src="' + esc(p.img) + '" alt="' + esc(p.title) + '" onerror="this.onerror=null; this.src=\'' + esc(p.fallback) + '\';" />' +
      '</div>' +
      '<div class="corp-pillar-stage-body">' +
        '<span class="ed-kicker">' + esc(p.chip) + ' &middot; ' + esc(p.meta) + '</span>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<p>' + esc(p.desc) + '</p>' +
        '<div class="corp-pillar-points">' +
          p.points.map((pt) => '<span>&#8212; ' + esc(pt) + '</span>').join('') +
        '</div>' +
        '<div style="margin-top:8px;">' +
          '<a href="/services" class="btn btn-primary btn-sm">Inspect Turnkey Workflow &rarr;</a>' +
        '</div>' +
      '</div>';
  }

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pillar]');
    if (!btn) return;
    renderPillar(btn.getAttribute('data-pillar'));
  });

  renderPillar('design');
}

function initCanvasCatalog() {
  const tabsEl = document.getElementById('canvasCatTabs');
  const stageEl = document.getElementById('canvasCatStage');
  const searchEl = document.getElementById('canvasCatSearch');
  const waBtn = document.getElementById('canvasCatWaBtn');
  if (!tabsEl || !stageEl) return;

  let activeColId = CANVAS_COLLECTIONS[0].id;
  let searchQuery = '';
  let activeArtFrame = 'yao-gold';
  let activeSpecItem = null;
  let activeArtwork = null;
  let artLedOn = false;

  function renderTabs() {
    tabsEl.innerHTML = CANVAS_COLLECTIONS.map((col) =>
      '<button type="button" class="corp-cat-tab ' + (col.id === activeColId ? 'is-active' : '') + '" role="tab" aria-selected="' + (col.id === activeColId ? 'true' : 'false') + '" data-canvas-col="' + esc(col.id) + '">' +
        esc(col.num + ' · ' + col.title + ' (' + col.pages + ')') +
      '</button>'
    ).join('');
  }

  function renderStage() {
    const col = CANVAS_COLLECTIONS.find((c) => c.id === activeColId) || CANVAS_COLLECTIONS[0];
    const q = searchQuery.trim().toLowerCase();

    if (col.isSvgArtGallery) {
      const filteredArt = CANVAS_ARTWORKS.filter((a) =>
        !q || (a.sku + ' ' + a.title + ' ' + a.desc).toLowerCase().includes(q)
      );
      stageEl.innerHTML =
        '<div class="corp-art-bar">' +
          '<div>' +
            '<strong>Anodized Aluminum Profiles (0.8 &times; 3.5 cm)</strong>' +
            '<span style="display:block; font-size:0.82rem; color:var(--slate);">Switch frame finish live or inspect 3000K indirect LED backlight in modal.</span>' +
          '</div>' +
          '<div class="corp-chip-row" id="inlineArtFrameGroup">' +
            '<button type="button" class="corp-chip ' + (activeArtFrame === 'yao-gold' ? 'is-active' : '') + '" data-inline-frame="yao-gold">Yao Gold (#C8A258)</button>' +
            '<button type="button" class="corp-chip ' + (activeArtFrame === 'dazzle-black' ? 'is-active' : '') + '" data-inline-frame="dazzle-black">Dazzle Black (#1E1E1E)</button>' +
            '<button type="button" class="corp-chip ' + (activeArtFrame === 'rose-gold' ? 'is-active' : '') + '" data-inline-frame="rose-gold">Rose Gold (#C58F7D)</button>' +
          '</div>' +
        '</div>' +
        '<div class="corp-canvas-grid">' +
          filteredArt.map((art) => {
            const label = '[' + art.sku + '] ' + art.title + ' [Frame: ' + activeArtFrame + ']';
            const added = isInBrief(label);
            return (
              '<article class="corp-canvas-card">' +
                '<div style="padding:20px; display:flex; justify-content:center; background:var(--alabaster-alt);">' +
                  '<div class="art-frame-box frame-' + esc(activeArtFrame) + '" style="width:180px;">' + art.svg + '</div>' +
                '</div>' +
                '<div class="corp-canvas-body">' +
                  '<span class="corp-canvas-sku">' + esc(art.sku) + '</span>' +
                  '<h3>' + esc(art.title) + '</h3>' +
                  '<p>' + esc(art.desc) + '<br><small style="color:var(--moss);">' + esc(art.dims) + '</small></p>' +
                  '<div class="corp-canvas-actions">' +
                    '<button type="button" class="btn btn-outline btn-sm" data-open-art="' + esc(art.sku) + '">3000K LED Preview</button>' +
                    '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-primary') + '" data-toggle-brief="' + esc(label) + '">' + (added ? 'In Brief ✓' : '+ Add to Brief') + '</button>' +
                  '</div>' +
                '</div>' +
              '</article>'
            );
          }).join('') +
        '</div>';
      initGalleryTiltCards(stageEl);
      syncCarouselState(true);
      return;
    }

    let doorHtml = '';
    if (col.hasDoorConfigurator) {
      doorHtml =
        '<div class="corp-door-config">' +
          '<div><label for="doorSeriesInput">Door Series</label><select id="doorSeriesInput">' +
            col.items.map((it) => '<option value="' + esc(it.sku + ' ' + it.name) + '">' + esc(it.sku + ' — ' + it.name) + '</option>').join('') +
          '</select></div>' +
          '<div><label for="doorWidthInput">Opening Width (mm)</label><input id="doorWidthInput" type="number" value="900" min="600" max="2400" step="10" /></div>' +
          '<div><label for="doorHeightInput">Opening Height (mm)</label><input id="doorHeightInput" type="number" value="2400" min="1800" max="3200" step="10" /></div>' +
          '<div><label for="doorQtyInput">Qty &amp; Action</label><div style="display:flex; gap:8px;"><input id="doorQtyInput" type="number" value="12" min="1" style="width:72px;" /><button type="button" class="btn btn-primary btn-sm" id="addDoorConfigBtn" style="flex:1;">+ Add Doors</button></div></div>' +
        '</div>';
    }

    const filtered = col.items.filter((item) =>
      !q || (item.sku + ' ' + item.name + ' ' + item.spec).toLowerCase().includes(q)
    );

    stageEl.innerHTML =
      doorHtml +
      '<div class="corp-canvas-grid">' +
        (filtered.length === 0
          ? '<p style="grid-column:1/-1; padding:24px; background:#fff; border:1px solid var(--border);">No series matched your search in this collection.</p>'
          : filtered.map((item) => {
              const label = '[' + item.sku + '] ' + item.name;
              const added = isInBrief(label);
              return (
                '<article class="corp-canvas-card">' +
                  '<div class="corp-canvas-media img-box">' +
                    '<img src="' + esc(item.img) + '" alt="' + esc(item.name) + '" loading="lazy" onerror="this.onerror=null; this.src=\'' + esc(item.fallback) + '\';" />' +
                  '</div>' +
                  '<div class="corp-canvas-body">' +
                    '<span class="corp-canvas-sku">' + esc(item.sku) + '</span>' +
                    '<h3>' + esc(item.name) + '</h3>' +
                    '<p>' + esc(item.spec) + '</p>' +
                    '<div class="corp-canvas-actions">' +
                      '<button type="button" class="btn btn-outline btn-sm" data-open-spec="' + esc(item.sku) + '">Inspect Spec</button>' +
                      '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-primary') + '" data-toggle-brief="' + esc(label) + '">' + (added ? 'In Brief ✓' : '+ Add to Brief') + '</button>' +
                    '</div>' +
                  '</div>' +
                '</article>'
              );
            }).join('')) +
      '</div>';
    initGalleryTiltCards(stageEl);
    syncCarouselState(true);
  }

  function getTrack() {
    return stageEl.querySelector('.corp-canvas-grid');
  }

  function syncCarouselState(resetScroll = false) {
    const track = getTrack();
    const statusEl = document.getElementById('canvasCarouselStatus');
    const prevBtn = document.getElementById('canvasPrevBtn');
    const nextBtn = document.getElementById('canvasNextBtn');
    if (!track) {
      if (statusEl) statusEl.textContent = 'Showing 0 of 0';
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      return;
    }
    if (resetScroll) track.scrollLeft = 0;

    const cards = Array.from(track.querySelectorAll('.corp-canvas-card'));
    const total = cards.length;
    if (!total) {
      if (statusEl) statusEl.textContent = 'Showing 0 of 0';
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      return;
    }

    const firstCard = cards[0];
    const step = (firstCard ? firstCard.offsetWidth : 340) + 24;
    const visibleCount = Math.max(1, Math.min(total, Math.round(track.clientWidth / step) || 1));
    const startIdx = Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    const endIdx = Math.min(total, startIdx + visibleCount);

    if (statusEl) {
      statusEl.textContent = 'Showing ' + (startIdx + 1) + '–' + endIdx + ' of ' + total;
    }
    if (prevBtn) prevBtn.disabled = track.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;

    if (track.dataset.scrollBound !== '1') {
      track.dataset.scrollBound = '1';
      track.addEventListener('scroll', () => syncCarouselState(false), { passive: true });
    }
  }

  function scrollCarousel(dir) {
    const track = getTrack();
    if (!track) return;
    const firstCard = track.querySelector('.corp-canvas-card');
    const step = (firstCard ? firstCard.offsetWidth : 340) + 24;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  document.getElementById('canvasPrevBtn')?.addEventListener('click', () => scrollCarousel(-1));
  document.getElementById('canvasNextBtn')?.addEventListener('click', () => scrollCarousel(1));
  stageEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollCarousel(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); scrollCarousel(1); }
  });
  window.addEventListener('resize', () => syncCarouselState(false), { passive: true });

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-canvas-col]');
    if (!btn) return;
    activeColId = btn.getAttribute('data-canvas-col');
    renderTabs();
    renderStage();
  });

  if (searchEl) {
    searchEl.addEventListener('input', () => {
      searchQuery = searchEl.value || '';
      renderStage();
    });
  }

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const col = CANVAS_COLLECTIONS.find((c) => c.id === activeColId) || CANVAS_COLLECTIONS[0];
      dispatchWhatsApp('*FIRSTLINE INTERIORS — WHITE-LABEL SPEC SHEET REQUEST*\nCollection: ' + col.num + ' · ' + col.title + ' (' + col.pages + ')');
    });
  }

  stageEl.addEventListener('click', (e) => {
    const inlineFrameBtn = e.target.closest('[data-inline-frame]');
    if (inlineFrameBtn) {
      activeArtFrame = inlineFrameBtn.getAttribute('data-inline-frame');
      renderStage();
      return;
    }

    if (e.target.closest('#addDoorConfigBtn')) {
      const series = document.getElementById('doorSeriesInput')?.value || 'Door Series';
      const w = document.getElementById('doorWidthInput')?.value || '900';
      const h = document.getElementById('doorHeightInput')?.value || '2400';
      const qty = document.getElementById('doorQtyInput')?.value || '1';
      addBriefItem(series + ' [' + w + '×' + h + 'mm] × ' + qty);
      return;
    }

    const specBtn = e.target.closest('[data-open-spec]');
    if (specBtn) {
      const sku = specBtn.getAttribute('data-open-spec');
      const col = CANVAS_COLLECTIONS.find((c) => c.id === activeColId);
      const item = col && col.items.find((it) => it.sku === sku);
      if (!item) return;
      activeSpecItem = item;
      const imgEl = document.getElementById('specModalImg');
      if (imgEl) {
        imgEl.src = item.img;
        imgEl.alt = item.name;
        imgEl.onerror = () => { imgEl.src = item.fallback; imgEl.onerror = null; };
      }
      const badgeEl = document.getElementById('specModalBadge');
      const titleEl = document.getElementById('specModalTitle');
      const descEl = document.getElementById('specModalDesc');
      const noteEl = document.getElementById('specCustomSku');
      if (badgeEl) badgeEl.textContent = col.num + ' · ' + col.title + ' · ' + item.sku;
      if (titleEl) titleEl.textContent = item.name;
      if (descEl) descEl.textContent = item.spec;
      if (noteEl) noteEl.value = '';
      openModal('specModal');
      return;
    }

    const artBtn = e.target.closest('[data-open-art]');
    if (artBtn) {
      const sku = artBtn.getAttribute('data-open-art');
      const art = CANVAS_ARTWORKS.find((a) => a.sku === sku);
      if (!art) return;
      activeArtwork = art;
      const preview = document.getElementById('artFramePreview');
      const titleEl = document.getElementById('artModalTitle');
      const descEl = document.getElementById('artModalDesc');
      const dimsEl = document.getElementById('artModalDims');
      const ledToggle = document.getElementById('artModalLedToggle');
      if (preview) {
        preview.innerHTML = art.svg;
        preview.className = 'art-frame-box frame-' + activeArtFrame;
      }
      if (titleEl) titleEl.textContent = art.sku + ' — ' + art.title;
      if (descEl) descEl.textContent = art.desc;
      if (dimsEl) dimsEl.textContent = art.dims;
      artLedOn = false;
      if (ledToggle) ledToggle.checked = false;
      document.querySelectorAll('#artModalFrameGroup [data-art-frame]').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-art-frame') === activeArtFrame);
      });
      openModal('artModal');
    }
  });

  document.getElementById('specModalAddBtn')?.addEventListener('click', () => {
    if (!activeSpecItem) return;
    const note = document.getElementById('specCustomSku')?.value.trim() || '';
    addBriefItem('[' + activeSpecItem.sku + '] ' + activeSpecItem.name + (note ? ' (' + note + ')' : ''));
    closeModal('specModal');
    renderStage();
  });

  document.getElementById('specModalWaBtn')?.addEventListener('click', () => {
    if (!activeSpecItem) return;
    dispatchWhatsApp('*FIRSTLINE INTERIORS — SPEC SHEET REQUEST*\nSeries: [' + activeSpecItem.sku + '] ' + activeSpecItem.name + '\nSpec: ' + activeSpecItem.spec);
  });

  document.getElementById('artModalFrameGroup')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-art-frame]');
    if (!btn) return;
    activeArtFrame = btn.getAttribute('data-art-frame');
    document.querySelectorAll('#artModalFrameGroup [data-art-frame]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const preview = document.getElementById('artFramePreview');
    if (preview) {
      preview.classList.remove('frame-yao-gold', 'frame-dazzle-black', 'frame-rose-gold');
      preview.classList.add('frame-' + activeArtFrame);
    }
  });

  document.getElementById('artModalLedToggle')?.addEventListener('change', (e) => {
    artLedOn = Boolean(e.target.checked);
    document.getElementById('artFramePreview')?.classList.toggle('has-led-3000k', artLedOn);
  });

  document.getElementById('artModalAddBtn')?.addEventListener('click', () => {
    if (!activeArtwork) return;
    addBriefItem('[' + activeArtwork.sku + '] ' + activeArtwork.title + ' [Frame: ' + activeArtFrame + (artLedOn ? ' + 3000K LED' : '') + ']');
    closeModal('artModal');
    renderStage();
  });

  renderTabs();
  renderStage();
}

function initGalleryTiltCards(container) {
  if (!container || prefersReducedMotion()) return;
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

  const cards = Array.from(container.querySelectorAll('.corp-canvas-card'));
  cards.forEach((card) => {
    if (card.dataset.tiltBound === '1') return;
    card.dataset.tiltBound = '1';

    let targetRx = 0;
    let targetRy = 0;
    let targetScale = 1;
    let curRx = 0;
    let curRy = 0;
    let curScale = 1;
    let rafId = 0;

    const tick = () => {
      const lerp = 0.16;
      curRx += (targetRx - curRx) * lerp;
      curRy += (targetRy - curRy) * lerp;
      curScale += (targetScale - curScale) * lerp;

      card.style.transform =
        'perspective(1000px) rotateX(' + curRx.toFixed(2) + 'deg) rotateY(' + curRy.toFixed(2) + 'deg) scale3d(' + curScale.toFixed(4) + ', ' + curScale.toFixed(4) + ', 1)';

      const settled =
        Math.abs(targetRx - curRx) < 0.02 &&
        Math.abs(targetRy - curRy) < 0.02 &&
        Math.abs(targetScale - curScale) < 0.0005;

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        if (targetRx === 0 && targetRy === 0 && targetScale === 1) {
          card.style.transform = '';
        }
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRx = -ny * 17;
      targetRy = nx * 17;
      targetScale = 1.02;
      card.style.setProperty('--glare-x', ((nx + 0.5) * 100).toFixed(1) + '%');
      card.style.setProperty('--glare-y', ((ny + 0.5) * 100).toFixed(1) + '%');
      card.style.setProperty('--glare-opacity', '1');
      schedule();
    });

    const resetTilt = () => {
      targetRx = 0;
      targetRy = 0;
      targetScale = 1;
      card.style.setProperty('--glare-opacity', '0');
      schedule();
    };

    card.addEventListener('pointerleave', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
  });
}

function initQuickSkuDesk() {
  const form = document.getElementById('quickSkuForm');
  const codeInput = document.getElementById('quickSkuCode');
  const catSelect = document.getElementById('quickSkuCategory');
  const dimInput = document.getElementById('quickSkuDim');
  const waBtn = document.getElementById('quickSkuWaBtn');
  if (!form || !codeInput || !catSelect || !dimInput) return;

  const populateCategories = (catalogItems) => {
    const prevValue = catSelect.value;
    const subCatsByCol = new Map();
    COLLECTION_ORDER.forEach((c) => subCatsByCol.set(c, new Set()));

    if (Array.isArray(catalogItems)) {
      catalogItems.forEach((item) => {
        const colName = item && item.collection ? String(item.collection).trim() : '';
        const catName = item && item.category ? String(item.category).trim() : '';
        if (!colName) return;
        if (!subCatsByCol.has(colName)) subCatsByCol.set(colName, new Set());
        if (catName && catName.toLowerCase() !== colName.toLowerCase()) {
          subCatsByCol.get(colName).add(catName);
        }
      });
    }

    const orderedCollections = Array.from(subCatsByCol.keys());
    const hasSubCategories = orderedCollections.some((c) => subCatsByCol.get(c).size > 0);

    if (!hasSubCategories) {
      catSelect.innerHTML = orderedCollections
        .map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>')
        .join('');
    } else {
      catSelect.innerHTML = orderedCollections
        .map((col) => {
          const subs = Array.from(subCatsByCol.get(col)).sort((a, b) => a.localeCompare(b));
          const opts = ['<option value="' + esc(col) + '">' + esc(col + ' (All)') + '</option>']
            .concat(subs.map((sub) => '<option value="' + esc(col + ' — ' + sub) + '">' + esc(sub) + '</option>'));
          return '<optgroup label="' + esc(col) + '">' + opts.join('') + '</optgroup>';
        })
        .join('');
    }

    if (prevValue && Array.from(catSelect.options).some((o) => o.value === prevValue)) {
      catSelect.value = prevValue;
    }
  };

  populateCategories(state.apiCatalog);
  fetchCatalog().then((res) => {
    if (res && Array.isArray(res.catalog) && res.catalog.length) {
      populateCategories(res.catalog);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = codeInput.value.trim();
    if (!code) {
      showToast('Enter an SKU or series code first.');
      codeInput.focus();
      return;
    }
    const cat = catSelect.value || 'General';
    const dim = dimInput.value.trim();
    addBriefItem('[' + code + '] ' + cat + (dim ? ' (' + dim + ')' : ''));
    codeInput.value = '';
    dimInput.value = '';
  });

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const code = codeInput.value.trim() || 'General Series';
      const cat = catSelect.value || 'Architectural Specification';
      const dim = dimInput.value.trim() || 'Standard Dimensions';
      dispatchWhatsApp([
        '*FIRSTLINE INTERIORS — WHITE-LABEL SPEC SHEET REQUEST*',
        'Series / SKU: ' + code,
        'Category: ' + cat,
        'Dimensions / Finish: ' + dim
      ].join('\n'));
    });
  }
}

function initLookbook() {
  const grid = document.getElementById('lookbookGrid');
  if (!grid) return;

  function render() {
    grid.innerHTML = CANVAS_LOOKBOOK.map((item, idx) => {
      const briefLabel = 'Lookbook — ' + item.title + ' [' + item.skuRef + ']';
      const specified = isInBrief(briefLabel);
      const catCls = item.clinical ? 'look-cat look-cat-clinical' : 'look-cat';
      return (
        '<button type="button" class="look-card img-box ' + item.span + '" data-open-lb="' + idx + '">' +
          '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.onerror=null; this.src=\'' + esc(item.fallback) + '\';" />' +
          '<div class="look-overlay">' +
            '<div class="look-top">' +
              '<span class="' + catCls + '">' + esc(item.cat) + '</span>' +
              (specified ? '<span class="look-specified">In Brief &#10003;</span>' : '') +
            '</div>' +
            '<div>' +
              '<h3>' + esc(item.title) + '</h3>' +
              '<p>' + esc(item.desc) + '</p>' +
            '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');
  }

  function updateLightbox() {
    const item = CANVAS_LOOKBOOK[state.lightboxIndex];
    if (!item) return;
    const img = document.getElementById('lbImg');
    if (img) {
      img.src = item.img;
      img.alt = item.title;
      img.onerror = () => { img.src = item.fallback; img.onerror = null; };
    }
    const counterEl = document.getElementById('lbCounter');
    const catEl = document.getElementById('lbCat');
    const titleEl = document.getElementById('lbTitle');
    const descEl = document.getElementById('lbDesc');
    const specEl = document.getElementById('lbSpec');
    if (counterEl) counterEl.textContent = String(state.lightboxIndex + 1).padStart(2, '0') + ' / ' + String(CANVAS_LOOKBOOK.length).padStart(2, '0');
    if (catEl) catEl.textContent = item.cat;
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (specEl) specEl.textContent = item.spec;

    const label = 'Lookbook — ' + item.title + ' [' + item.skuRef + ']';
    const btn = document.getElementById('lbAddBtn');
    if (btn) {
      const added = isInBrief(label);
      btn.className = 'btn ' + (added ? 'btn-added' : 'btn-primary');
      btn.textContent = added ? 'Specified in Brief ✓' : '+ Specify This Look in Brief';
    }
  }

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-lb]');
    if (!btn) return;
    state.lightboxIndex = Number(btn.getAttribute('data-open-lb')) || 0;
    updateLightbox();
    openModal('lightboxModal');
  });

  document.getElementById('lbPrevBtn')?.addEventListener('click', () => {
    state.lightboxIndex = (state.lightboxIndex - 1 + CANVAS_LOOKBOOK.length) % CANVAS_LOOKBOOK.length;
    updateLightbox();
  });
  document.getElementById('lbNextBtn')?.addEventListener('click', () => {
    state.lightboxIndex = (state.lightboxIndex + 1) % CANVAS_LOOKBOOK.length;
    updateLightbox();
  });
  document.getElementById('lbAddBtn')?.addEventListener('click', () => {
    const item = CANVAS_LOOKBOOK[state.lightboxIndex];
    if (!item) return;
    addBriefItem('Lookbook — ' + item.title + ' [' + item.skuRef + ']');
    updateLightbox();
    render();
  });
  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightboxModal');
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') {
      state.lightboxIndex = (state.lightboxIndex - 1 + CANVAS_LOOKBOOK.length) % CANVAS_LOOKBOOK.length;
      updateLightbox();
    } else if (e.key === 'ArrowRight') {
      state.lightboxIndex = (state.lightboxIndex + 1) % CANVAS_LOOKBOOK.length;
      updateLightbox();
    }
  });

  render();
  initMobileSectorsCarousel(grid);
}

function initMobileSectorsCarousel(grid) {
  const prevBtn = document.getElementById('lookbookPrevBtn');
  const nextBtn = document.getElementById('lookbookNextBtn');
  const statusEl = document.getElementById('lookbookCarouselStatus');
  if (!grid || !prevBtn || !nextBtn || !statusEl) return;

  let scrollRaf = 0;

  const updateState = () => {
    scrollRaf = 0;
    const cards = Array.from(grid.querySelectorAll('.look-card'));
    const total = cards.length;
    if (!total) return;

    if (window.innerWidth > 1024) {
      cards.forEach((c) => {
        c.style.transform = '';
        c.style.setProperty('--glare-opacity', '0');
      });
      return;
    }

    const firstCard = cards[0];
    const step = (firstCard ? firstCard.offsetWidth : 300) + 18;
    const idx = Math.min(total - 1, Math.max(0, Math.round(grid.scrollLeft / step)));
    const cat = CANVAS_LOOKBOOK[idx] ? CANVAS_LOOKBOOK[idx].cat : '';
    statusEl.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') + (cat ? ' · ' + cat : '');
    prevBtn.disabled = grid.scrollLeft <= 2;
    nextBtn.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2;
  };

  grid.addEventListener('scroll', () => {
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateState);
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateState);
  }, { passive: true });

  const stepBy = (dir) => {
    const firstCard = grid.querySelector('.look-card');
    const step = (firstCard ? firstCard.offsetWidth : 300) + 18;
    grid.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  prevBtn.addEventListener('click', () => stepBy(-1));
  nextBtn.addEventListener('click', () => stepBy(1));

  if (!prefersReducedMotion()) {
    grid.querySelectorAll('.look-card').forEach((card) => {
      if (card.dataset.sectorTilt === '1') return;
      card.dataset.sectorTilt = '1';

      card.addEventListener('pointermove', (e) => {
        if (window.innerWidth > 1024 || e.pointerType === 'touch') return;
        const r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          'perspective(1000px) rotateX(' + (-ny * 10).toFixed(2) + 'deg) rotateY(' + (nx * 10).toFixed(2) + 'deg) scale3d(1.015, 1.015, 1)';
        card.style.setProperty('--glare-x', ((nx + 0.5) * 100).toFixed(1) + '%');
        card.style.setProperty('--glare-y', ((ny + 0.5) * 100).toFixed(1) + '%');
        card.style.setProperty('--glare-opacity', '1');
      });

      const reset = () => {
        card.style.transform = '';
        card.style.setProperty('--glare-opacity', '0');
      };
      card.addEventListener('pointerleave', reset);
      card.addEventListener('pointercancel', reset);
    });
  }

  updateState();
}

function initHomeEstimator() {
  const sectorGroup = document.getElementById('estSectorGroup');
  const slider = document.getElementById('estAreaSlider');
  const presetGroup = document.getElementById('estPresetGroup');
  const tierGroup = document.getElementById('estTierGroup');
  const areaReadout = document.getElementById('estAreaReadout');
  const containerOut = document.getElementById('estContainerOut');
  const weeksOut = document.getElementById('estWeeksOut');
  const savingsOut = document.getElementById('estSavingsOut');
  const loadBtn = document.getElementById('estLoadBriefBtn');

  if (!sectorGroup || !slider || !tierGroup) return;

  const est = {
    sector: 'apartment',
    area: Number(slider.value) || 360,
    tier: 'signature'
  };

  const SECTOR_LABELS = {
    apartment: 'Luxury Apartment',
    villa: 'Private Villa',
    hospital: 'Hospital / Healthcare',
    hotel: 'Hotel / Commercial'
  };
  const TIER_LABELS = {
    contemporary: 'Contemporary / Clinical',
    signature: 'Signature Executive',
    bespoke: 'Bespoke Flagship'
  };

  function computePlan() {
    const a = est.area;
    let container = '1 × 20ft GP Mixed Container';
    if (a > 1400) container = '3+ × 40ft HC (Staged Phased Supply)';
    else if (a > 600) container = '2 × 40ft High-Cube Containers';
    else if (a > 220) container = '1 × 40ft High-Cube Container';

    const sectorAdd = est.sector === 'hospital' || est.sector === 'hotel' ? 1 : 0;
    const areaAdd = a > 1200 ? 3 : a > 550 ? 2 : a > 250 ? 1 : 0;
    const tierAdd = est.tier === 'bespoke' ? 2 : est.tier === 'signature' ? 1 : 0;

    const w1 = 2 + (a > 1000 ? 1 : 0) + sectorAdd;
    const w2 = 4 + tierAdd + (a > 1200 ? 2 : a > 450 ? 1 : 0);
    const w3 = 5 + (a > 1400 ? 1 : 0);
    const w4 = 3 + areaAdd + sectorAdd + (est.tier === 'bespoke' ? 1 : 0);
    const total = w1 + w2 + w3 + w4;

    const savingsMap = {
      contemporary: '25%–32%',
      signature: '28%–35%',
      bespoke: '32%–40%'
    };

    return { container, total, savings: savingsMap[est.tier] || '25%–40%', bars: [w1, w2, w3, w4] };
  }

  function render() {
    const plan = computePlan();
    if (areaReadout) areaReadout.textContent = est.area.toLocaleString('en-US') + ' m²';
    if (containerOut) containerOut.textContent = plan.container;
    if (weeksOut) weeksOut.textContent = plan.total + ' Weeks';
    if (savingsOut) savingsOut.textContent = plan.savings;

    plan.bars.forEach((wks, idx) => {
      const i = idx + 1;
      const lbl = document.getElementById('estBar' + i + 'Label');
      const fill = document.getElementById('estBar' + i + 'Fill');
      if (lbl) lbl.textContent = wks + ' wks';
      if (fill) fill.style.width = Math.round((wks / plan.total) * 100) + '%';
    });

    if (presetGroup) {
      presetGroup.querySelectorAll('[data-est-preset]').forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-est-preset')) === est.area);
      });
    }
  }

  sectorGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-est-sector]');
    if (!btn) return;
    est.sector = btn.getAttribute('data-est-sector');
    sectorGroup.querySelectorAll('[data-est-sector]').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  tierGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-est-tier]');
    if (!btn) return;
    est.tier = btn.getAttribute('data-est-tier');
    tierGroup.querySelectorAll('[data-est-tier]').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  slider.addEventListener('input', () => {
    est.area = Number(slider.value) || 360;
    render();
  });

  presetGroup?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-est-preset]');
    if (!btn) return;
    est.area = Number(btn.getAttribute('data-est-preset')) || 360;
    slider.value = String(est.area);
    render();
  });

  loadBtn?.addEventListener('click', () => {
    const plan = computePlan();
    addBriefItem(
      'Turnkey Estimator Plan — ' +
      (SECTOR_LABELS[est.sector] || est.sector) + ' · ' + est.area + ' m² · ' +
      (TIER_LABELS[est.tier] || est.tier) + ' [' + plan.container + ', ' + plan.total + ' Weeks]'
    );
    window.location.href = '/brief';
  });

  render();
}

function initCorporateMotion() {
  if (prefersReducedMotion()) return;

  [
    '#process .corp-vm-grid',
    '#process .corp-pillars-grid',
    '#healthcare .corp-hosp-pillars-cards',
    '#estimator .corp-stages-list'
  ].forEach((sel) => {
    const container = document.querySelector(sel);
    if (!container) return;
    const items = Array.from(container.querySelectorAll('[data-motion-reveal]'));
    if (!items.length) return;

    inView(container, () => {
      const anim = animate(items, { opacity: 1, y: 0 }, { delay: stagger(0.06), duration: 0.6, ease: EASE_ARCH });
      if (anim && anim.finished) {
        anim.finished.then(() => { items.forEach((el) => { el.style.willChange = 'auto'; }); });
      }
    }, { amount: 0.08 });
  });
}

export async function initHomePage() {
  initBrandIntroPreloader();
  initElementisMotion();
  initPillarStage();
  initCanvasCatalog();
  initQuickSkuDesk();
  initLookbook();
  initHomeEstimator();
  initCorporateMotion();
}
