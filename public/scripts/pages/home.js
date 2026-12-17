import { fetchCatalog } from '../core/api-client.js';
import { addBriefItem, isInBrief } from '../core/brief-store.js';
import { EASE_ARCH, animate, inView, prefersReducedMotion, scroll, splitLinesForMask, stagger } from '../core/motion.js';
import { esc, initElementisMotion, openModal, state } from '../core/shared.js';
import { LOOKBOOK } from './lookbook-data.js';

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

function initVideoHeroControls() {
  const heroSection = document.getElementById('top');
  const ambient = document.getElementById('heroAmbientVideo');
  const toggleAmbientBtn = document.getElementById('toggleAmbientVideoBtn');
  const openReelBtn = document.getElementById('openVideoReelBtn');
  const cursorEl = document.getElementById('videoHeroCursor');
  const modal = document.getElementById('videoReelModal');
  const backdrop = document.getElementById('videoReelBackdrop');
  const closeReelBtn = document.getElementById('closeVideoReelBtn');
  const modalVideo = document.getElementById('modalReelVideo');
  const playPauseBtn = document.getElementById('reelPlayPauseBtn');
  const muteBtn = document.getElementById('reelMuteBtn');
  const seekBar = document.getElementById('reelSeekBar');
  const timeDisplay = document.getElementById('reelTimeDisplay');
  if (!heroSection || !ambient || !modal || !modalVideo) return;

  let userPausedAmbient = false;
  ambient.loop = true;
  modalVideo.loop = true;
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    ambient.pause();
    if (toggleAmbientBtn) {
      toggleAmbientBtn.textContent = 'Play Reel';
      toggleAmbientBtn.setAttribute('aria-pressed', 'true');
      toggleAmbientBtn.setAttribute('aria-label', 'Play background video');
    }
  }

  if (cursorEl && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let active = false;
    let rafId = null;

    function renderCursor() {
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;
      cursorEl.style.transform = 'translate3d(' + curX.toFixed(1) + 'px, ' + curY.toFixed(1) + 'px, 0)';
      if (active || Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
        rafId = requestAnimationFrame(renderCursor);
      } else {
        rafId = null;
      }
    }

    heroSection.addEventListener('mousemove', (e) => {
      if (e.target.closest('.el-video-hero-bottom')) {
        cursorEl.classList.remove('is-visible');
        active = false;
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        curX = targetX;
        curY = targetY;
        active = true;
      }
      cursorEl.classList.add('is-visible');
      if (!rafId) rafId = requestAnimationFrame(renderCursor);
    });

    heroSection.addEventListener('mouseleave', () => {
      active = false;
      cursorEl.classList.remove('is-visible');
      cursorEl.classList.remove('is-clicked');
    });

    heroSection.addEventListener('mousedown', (e) => {
      if (!e.target.closest('.el-video-hero-bottom')) {
        cursorEl.classList.add('is-clicked');
      }
    });
    window.addEventListener('mouseup', () => {
      cursorEl.classList.remove('is-clicked');
    });
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function syncModalControls() {
    if (playPauseBtn) {
      const playing = !modalVideo.paused && !modalVideo.ended;
      playPauseBtn.textContent = playing ? 'Pause' : 'Play';
      playPauseBtn.setAttribute('aria-pressed', String(playing));
      playPauseBtn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }
    if (muteBtn) {
      muteBtn.textContent = modalVideo.muted ? 'Muted' : 'Sound On';
      muteBtn.setAttribute('aria-pressed', String(modalVideo.muted));
      muteBtn.setAttribute('aria-label', modalVideo.muted ? 'Unmute video' : 'Mute video');
    }
    if (timeDisplay) {
      timeDisplay.textContent = fmtTime(modalVideo.currentTime) + ' / ' + fmtTime(modalVideo.duration);
    }
    if (seekBar && Number.isFinite(modalVideo.duration) && modalVideo.duration > 0) {
      seekBar.value = String((modalVideo.currentTime / modalVideo.duration) * 100);
    }
  }

  function openReelModal() {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (cursorEl) cursorEl.classList.remove('is-visible');
    ambient.pause();
    modalVideo.loop = true;
    modalVideo.muted = true;
    if (Number.isFinite(ambient.currentTime) && modalVideo.readyState >= 1) {
      try { modalVideo.currentTime = ambient.currentTime; } catch {}
    }
    const p = modalVideo.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    syncModalControls();
    if (closeReelBtn) closeReelBtn.focus();
  }

  function closeReelModal() {
    if (modal.hidden) return;
    modalVideo.pause();
    modal.hidden = true;
    document.body.style.overflow = '';
    if (!userPausedAmbient && !prefersReduced) {
      ambient.loop = true;
      const p = ambient.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
    if (openReelBtn) openReelBtn.focus();
  }

  heroSection.addEventListener('click', (e) => {
    if (e.target.closest('.el-video-hero-bottom')) return;
    openReelModal();
  });

  if (toggleAmbientBtn) {
    toggleAmbientBtn.addEventListener('click', () => {
      if (ambient.paused) {
        userPausedAmbient = false;
        ambient.loop = true;
        const p = ambient.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        toggleAmbientBtn.textContent = 'Pause Reel';
        toggleAmbientBtn.setAttribute('aria-pressed', 'false');
        toggleAmbientBtn.setAttribute('aria-label', 'Pause background video');
      } else {
        userPausedAmbient = true;
        ambient.pause();
        toggleAmbientBtn.textContent = 'Play Reel';
        toggleAmbientBtn.setAttribute('aria-pressed', 'true');
        toggleAmbientBtn.setAttribute('aria-label', 'Play background video');
      }
    });
  }
  ambient.addEventListener('ended', () => {
    if (!userPausedAmbient && modal.hidden) {
      ambient.loop = true;
      ambient.currentTime = 0;
      const p = ambient.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  });

  if (openReelBtn) openReelBtn.addEventListener('click', (e) => { e.stopPropagation(); openReelModal(); });
  if (closeReelBtn) closeReelBtn.addEventListener('click', closeReelModal);
  if (backdrop) backdrop.addEventListener('click', closeReelModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeReelModal();
  });

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      if (modalVideo.paused || modalVideo.ended) {
        modalVideo.loop = true;
        const p = modalVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        modalVideo.pause();
      }
      syncModalControls();
    });
  }
  modalVideo.addEventListener('ended', () => {
    if (!modal.hidden) {
      modalVideo.loop = true;
      modalVideo.currentTime = 0;
      const p = modalVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  });
  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      modalVideo.muted = !modalVideo.muted;
      syncModalControls();
    });
  }
  if (seekBar) {
    seekBar.addEventListener('input', () => {
      if (Number.isFinite(modalVideo.duration) && modalVideo.duration > 0) {
        modalVideo.currentTime = (parseFloat(seekBar.value) / 100) * modalVideo.duration;
      }
    });
  }
  modalVideo.addEventListener('timeupdate', syncModalControls);
  modalVideo.addEventListener('loadedmetadata', syncModalControls);
  modalVideo.addEventListener('play', syncModalControls);
  modalVideo.addEventListener('pause', syncModalControls);
}

function renderLookbook() {
  const grid = document.getElementById('lookbookGrid');
  if (!grid) return;

  grid.innerHTML = LOOKBOOK.map((item, idx) => {
    const briefLabel = 'Lookbook — ' + item.title + ' [' + item.skuRef + ']';
    const specified = isInBrief(briefLabel);
    const catCls = item.clinical ? 'look-cat look-cat-clinical' : 'look-cat';

    return (
      '<button type="button" class="look-card img-box ' + item.span + '" data-open-lb="' + idx + '">' +
        '<img src="' + esc(item.img) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' +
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

function updateLightboxContent() {
  const item = LOOKBOOK[state.lightboxIndex];
  if (!item) return;

  const img = document.getElementById('lbImg');
  if (img) {
    img.style.opacity = '1';
    img.src = item.img;
    img.alt = item.title;
  }

  const counterEl = document.getElementById('lbCounter');
  const catEl = document.getElementById('lbCat');
  const titleEl = document.getElementById('lbTitle');
  const descEl = document.getElementById('lbDesc');
  const specEl = document.getElementById('lbSpec');
  if (counterEl) counterEl.textContent = String(state.lightboxIndex + 1).padStart(2, '0') + ' / ' + String(LOOKBOOK.length).padStart(2, '0');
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

function openLightbox(idx) {
  state.lightboxIndex = (idx + LOOKBOOK.length) % LOOKBOOK.length;
  updateLightboxContent();
  openModal('lightboxModal');
}

function renderHomeFeaturedCatalog() {
  const container = document.getElementById('homeFeaturedGrid');
  if (!container || !state.apiLoaded) return;

  const seen = new Set();
  const featured = [];
  for (const row of state.apiCatalog) {
    if (!row.image_url) continue;
    const coll = row.collection || row.category;
    if (seen.has(coll)) continue;
    seen.add(coll);
    featured.push(row);
    if (featured.length >= 6) break;
  }
  if (featured.length === 0) return;

  container.innerHTML = featured.map((row) => {
    const briefLabel = '[' + (row.sku_code || 'SKU') + '] ' + (row.name || '');
    const added = isInBrief(briefLabel);
    const rate = Number(row.unit_price_kes || 0);
    const priceText = rate > 0
      ? 'KES ' + rate.toLocaleString('en-KE') + ' / ' + (row.unit || 'Unit')
      : 'Quote on Brief · ' + (row.unit || 'Unit');
    const imgHtml = row.image_url
      ? '<img src="' + esc(row.image_url) + '" alt="' + esc(row.name || '') + '" loading="lazy" onerror="this.style.opacity=\'0\'; this.onerror=null;" />'
      : '';

    return (
      '<article class="sku-card">' +
        '<div class="sku-media img-box">' +
          imgHtml +
          '<div class="sku-media-badges">' +
            '<span class="sku-badge">' + esc(row.collection || row.category || '') + '</span>' +
            '<span class="sku-code">' + esc(row.sku_code || '') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="sku-body">' +
          '<small>' + esc(row.category || '') + '</small>' +
          '<h4>' + esc(row.name || '') + '</h4>' +
          '<p>' + esc((row.description || '').slice(0, 110)) + ((row.description || '').length > 110 ? '...' : '') + '</p>' +
          '<span class="rate-pill ' + (rate > 0 ? 'rate-pill-priced' : '') + '">' + esc(priceText) + '</span>' +
        '</div>' +
        '<div class="sku-actions">' +
          '<a href="/collections" class="btn btn-outline btn-sm">View in Catalog</a>' +
          '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-primary') + '" data-toggle-brief="' + esc(briefLabel) + '">' +
            (added ? 'In Brief ✓' : '+ Add to Brief') +
          '</button>' +
        '</div>' +
      '</article>'
    );
  }).join('');

  initElementisMotion();
}

const MATERIAL_WORLDS_HREFS = [
  '/collections?collection=Stone%20%26%20Slabs',
  '/collections?collection=Kitchens%20%26%20Wardrobes',
  '/collections?collection=Furniture',
  '/collections?collection=Porcelain%20%26%20Tiles'
];

function initMaterialWorldsShowcase() {
  const track = document.getElementById('mwPinnedTrack');
  const stage = document.getElementById('mwStickyStage');
  const centerCard = document.getElementById('mwCenterCard');
  const counterEl = document.getElementById('mwCounterCurrent');
  const scrollCueEl = document.getElementById('mwScrollCue');
  const badgeEl = document.getElementById('mwDiscoverBadge');
  const bgLayers = Array.from(document.querySelectorAll('[data-mw-bg]'));
  const insetImgs = Array.from(document.querySelectorAll('[data-mw-inset]'));
  const titles = Array.from(document.querySelectorAll('.mw-slide-title'));
  const descs = Array.from(document.querySelectorAll('.mw-slide-desc'));
  const stepDots = Array.from(document.querySelectorAll('[data-mw-jump]'));

  if (!track || !stage || !centerCard || bgLayers.length < 4) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIndex = 0;

  function applySlideState(idx, progressAlongTransitions) {
    const safeIdx = Math.max(0, Math.min(3, idx));
    if (safeIdx !== activeIndex) {
      activeIndex = safeIdx;
    }

    if (counterEl) {
      counterEl.textContent = String(safeIdx + 1).padStart(2, '0');
    }
    centerCard.setAttribute('href', MATERIAL_WORLDS_HREFS[safeIdx]);

    if (scrollCueEl) {
      scrollCueEl.textContent = safeIdx === 3 ? '( Continue )' : '( Keep Scrolling )';
    }

    titles.forEach((el, i) => el.classList.toggle('is-active', i === safeIdx));
    descs.forEach((el, i) => el.classList.toggle('is-active', i === safeIdx));
    stepDots.forEach((btn, i) => btn.classList.toggle('is-active', i === safeIdx));

    // Three transitions (0->1, 1->2, 2->3) mapped cleanly across normalized progress [0..3]
    const totalPhase = Math.max(0, Math.min(3, progressAlongTransitions));
    for (let m = 1; m <= 3; m++) {
      const localP = Math.max(0, Math.min(1, totalPhase - (m - 1)));
      const bgLayer = bgLayers[m];
      const insetImg = insetImgs[m];
      if (bgLayer) {
        const bgScale = (1.07 - 0.07 * localP).toFixed(4);
        bgLayer.style.setProperty('--mw-bg-scale', bgScale);
        if (localP >= 0.995) {
          bgLayer.classList.add('is-complete');
          bgLayer.style.setProperty('--mw-open', '101%');
        } else {
          bgLayer.classList.remove('is-complete');
          bgLayer.style.setProperty('--mw-open', (localP * 101).toFixed(2) + '%');
        }
      }
      if (insetImg) {
        const topPct = Math.max(0, (1 - localP) * 100);
        const insetScale = (1.08 - 0.08 * localP).toFixed(4);
        insetImg.style.clipPath = 'inset(' + topPct.toFixed(2) + '% 0 0 0)';
        insetImg.style.setProperty('--mw-inset-scale', insetScale);
      }
    }
  }

  let targetProgress = 0;
  let smoothProgress = 0;
  let louverRaf = null;

  function computeTargetProgress() {
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const scrolled = Math.max(0, Math.min(maxScroll, -rect.top));
    return scrolled / maxScroll;
  }

  function renderNorm(norm) {
    // Piecewise segment curve:
    // Segments 0, 1, 2 each span 0.27 of progress (0.00-0.27, 0.27-0.54, 0.54-0.81).
    // Within each segment: first 42% dwells cleanly at rest (wipe = 0), remaining 58% eases smoothly.
    // Segment 3 (0.81-1.00) holds Slide 04 cleanly before releasing into the CTA below.
    let segIndex = 3;
    let wipe = 0;
    if (norm < 0.81) {
      segIndex = Math.min(2, Math.floor(norm / 0.27));
      const segStart = segIndex * 0.27;
      const u = Math.max(0, Math.min(1, (norm - segStart) / 0.27));
      if (u > 0.42) {
        const t = (u - 0.42) / 0.58;
        wipe = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }
    }

    const phase = segIndex + wipe;
    const idx = Math.max(0, Math.min(3, segIndex + (wipe >= 0.5 ? 1 : 0)));
    applySlideState(idx, phase);
  }

  function tickLouver() {
    if (prefersReduced) {
      louverRaf = null;
      return;
    }
    const diff = targetProgress - smoothProgress;
    if (Math.abs(diff) < 0.0001) {
      smoothProgress = targetProgress;
      renderNorm(smoothProgress);
      louverRaf = null;
      return;
    }
    smoothProgress += diff * 0.08;
    renderNorm(smoothProgress);
    louverRaf = window.requestAnimationFrame(tickLouver);
  }

  function kickLouver() {
    targetProgress = computeTargetProgress();
    if (!louverRaf && !prefersReduced) {
      louverRaf = window.requestAnimationFrame(tickLouver);
    }
  }

  if (!prefersReduced) {
    targetProgress = computeTargetProgress();
    smoothProgress = targetProgress;
    renderNorm(smoothProgress);
    window.addEventListener('scroll', kickLouver, { passive: true });
    window.addEventListener('resize', kickLouver, { passive: true });
  } else {
    applySlideState(0, 0);
  }

  stepDots.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetIdx = Number(btn.getAttribute('data-mw-jump')) || 0;
      if (prefersReduced) {
        applySlideState(targetIdx, targetIdx);
        return;
      }
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetNorm = Math.min(0.98, targetIdx * 0.27 + 0.02);
      window.scrollTo({
        top: Math.round(trackTop + maxScroll * targetNorm + 4),
        behavior: 'smooth'
      });
    });
  });

  // Magnetic Discover More badge cursor tracking over #mwCenterCard
  if (badgeEl && !prefersReduced) {
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let magRaf = null;

    const tickMagnetic = () => {
      currX += (targetX - currX) * 0.16;
      currY += (targetY - currY) * 0.16;
      badgeEl.style.transform = 'translate(calc(-50% + ' + currX.toFixed(2) + 'px), calc(-50% + ' + currY.toFixed(2) + 'px))';
      if (Math.abs(targetX - currX) > 0.25 || Math.abs(targetY - currY) > 0.25) {
        magRaf = window.requestAnimationFrame(tickMagnetic);
      } else {
        magRaf = null;
      }
    };

    const kickMagnetic = () => {
      if (!magRaf) magRaf = window.requestAnimationFrame(tickMagnetic);
    };

    centerCard.addEventListener('mousemove', (e) => {
      const insetRect = (document.getElementById('mwInsetFrame') || centerCard).getBoundingClientRect();
      const relX = e.clientX - (insetRect.left + insetRect.width / 2);
      const relY = e.clientY - (insetRect.top + insetRect.height / 2);
      const maxX = insetRect.width * 0.28;
      const maxY = insetRect.height * 0.28;
      targetX = Math.max(-maxX, Math.min(maxX, relX * 0.45));
      targetY = Math.max(-maxY, Math.min(maxY, relY * 0.45));
      kickMagnetic();
    });

    centerCard.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      kickMagnetic();
    });
  }
}

function initHomeMotionChoreography() {
  if (prefersReducedMotion()) return;

  // Section 2 Editorial Manifesto: split-text line-mask reveal
  const statementEl = document.querySelector('#overview .el-statement');
  if (statementEl) {
    requestAnimationFrame(() => {
      const lines = splitLinesForMask(statementEl);
      if (lines.length > 0) {
        lines.forEach((line) => {
          line.style.transform = 'translateY(105%)';
        });
        inView(statementEl, () => {
          animate(
            lines,
            { y: ['105%', '0%'] },
            { delay: stagger(0.065), duration: 0.72, ease: EASE_ARCH }
          );
        }, { margin: '-10% 0px' });
      }
    });
  }

  // Section 2 4:5 Architectural Photo: subtle scroll parallax
  const manifestoFrame = document.querySelector('#overview .ed-frame-4x5');
  const manifestoImg = manifestoFrame && manifestoFrame.querySelector('img');
  if (manifestoFrame && manifestoImg) {
    scroll(
      animate(manifestoImg, { y: ['-6%', '6%'], scale: [1.08, 1.08] }, { ease: 'linear' }),
      { target: manifestoFrame, offset: ['start end', 'end start'] }
    );
  }

  // Section 3 Single-Roof Architecture: single-fire reveal across 4 disciplines (pre-paint hidden via data-motion-reveal)
  const govList = document.querySelector('#governance .ed-governance-list');
  const disciplineRows = govList ? Array.from(govList.querySelectorAll('.ed-discipline-row')) : [];
  if (govList && disciplineRows.length > 0) {
    const rules = disciplineRows.map((row) => {
      let rule = row.querySelector('.ed-discipline-rule');
      if (!rule) {
        rule = document.createElement('span');
        rule.className = 'ed-discipline-rule';
        rule.setAttribute('aria-hidden', 'true');
        row.prepend(rule);
      }
      return rule;
    });
    inView(govList, () => {
      animate(rules, { scaleX: [0, 1] }, { delay: stagger(0.08), duration: 0.55, ease: EASE_ARCH });
      const anim = animate(
        disciplineRows,
        { opacity: 1, y: 0 },
        { delay: stagger(0.08), duration: 0.65, ease: EASE_ARCH }
      );
      if (anim && anim.finished) {
        anim.finished.then(() => {
          disciplineRows.forEach((row) => { row.style.willChange = 'auto'; });
        });
      }
    }, { amount: 0.12 });
  }

  // Section 5 Sector Delivery Authority: single-fire staggered 4-column entrance (pre-paint hidden via data-motion-reveal)
  const sectorsGrid = document.querySelector('#sectors .ed-sectors-grid');
  const sectorItems = sectorsGrid ? Array.from(sectorsGrid.querySelectorAll('.ed-sector-item')) : [];
  if (sectorsGrid && sectorItems.length > 0) {
    inView(sectorsGrid, () => {
      const anim = animate(
        sectorItems,
        { opacity: 1, y: 0 },
        { delay: stagger(0.08), duration: 0.65, ease: EASE_ARCH }
      );
      if (anim && anim.finished) {
        anim.finished.then(() => {
          sectorItems.forEach((item) => { item.style.willChange = 'auto'; });
        });
      }
    }, { amount: 0.12 });
  }
}

export async function initHomePage() {
  initBrandIntroPreloader();
  initVideoHeroControls();
  initMaterialWorldsShowcase();
  initHomeMotionChoreography();
  renderLookbook();

  document.addEventListener('click', (e) => {
    const lbBtn = e.target.closest('[data-open-lb]');
    if (lbBtn) openLightbox(Number(lbBtn.getAttribute('data-open-lb')) || 0);
  });

  const lbPrev = document.getElementById('lbPrevBtn');
  const lbNext = document.getElementById('lbNextBtn');
  const lbAdd = document.getElementById('lbAddBtn');
  if (lbPrev) lbPrev.addEventListener('click', () => { state.lightboxIndex = (state.lightboxIndex - 1 + LOOKBOOK.length) % LOOKBOOK.length; updateLightboxContent(); });
  if (lbNext) lbNext.addEventListener('click', () => { state.lightboxIndex = (state.lightboxIndex + 1) % LOOKBOOK.length; updateLightboxContent(); });
  if (lbAdd) {
    lbAdd.addEventListener('click', () => {
      const item = LOOKBOOK[state.lightboxIndex];
      if (!item) return;
      addBriefItem('Lookbook — ' + item.title + ' [' + item.skuRef + ']');
      updateLightboxContent();
      renderLookbook();
    });
  }

  await fetchCatalog();
  renderHomeFeaturedCatalog();
}
