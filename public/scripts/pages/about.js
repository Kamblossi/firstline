import { EASE_ARCH, animate, inView, initScrollWordReveal, prefersReducedMotion, stagger } from '../core/motion.js';
import { closeModal, openModal } from '../core/shared.js';

function initAboutGallery() {
  const track = document.getElementById('aboutGalleryTrack');
  const prev = document.getElementById('aboutGalPrev');
  const next = document.getElementById('aboutGalNext');
  if (!track) return;

  prev?.addEventListener('click', () => track.scrollBy({ left: -420, behavior: 'smooth' }));
  next?.addEventListener('click', () => track.scrollBy({ left: 420, behavior: 'smooth' }));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') track.scrollBy({ left: 420, behavior: 'smooth' });
    else if (e.key === 'ArrowLeft') track.scrollBy({ left: -420, behavior: 'smooth' });
  });
}

function initVrAndVideoModals() {
  const vrModal = document.getElementById('vrModal');
  const vrIframe = document.getElementById('vrModalIframe');
  const ytIframe = document.getElementById('aboutModalYoutube');
  const mp4Player = document.getElementById('aboutModalVideo');

  function resetMediaModals() {
    if (vrIframe && vrIframe.src !== 'about:blank') vrIframe.src = 'about:blank';
    if (ytIframe) {
      ytIframe.src = 'about:blank';
      ytIframe.hidden = true;
    }
    if (mp4Player) {
      mp4Player.pause();
      mp4Player.removeAttribute('src');
      const srcEl = mp4Player.querySelector('source');
      if (srcEl) srcEl.removeAttribute('src');
      mp4Player.load();
    }
  }

  document.getElementById('vrStageFullscreenBtn')?.addEventListener('click', () => {
    const stage = document.getElementById('featuredVrStage');
    if (stage && stage.requestFullscreen) {
      stage.requestFullscreen().catch(() => {});
    }
  });

  document.addEventListener('click', (e) => {
    const vrBtn = e.target.closest('[data-open-vr]');
    if (vrBtn) {
      const title = vrBtn.getAttribute('data-vr-title') || '360° VR Tour';
      const vrUrl = vrBtn.getAttribute('data-vr-url') || 'https://yun.kujiale.com/design/3FO3ECEGYJNN/show';
      const desc = vrBtn.getAttribute('data-vr-desc') || '';
      const titleEl = document.getElementById('vrModalTitle');
      const descEl = document.getElementById('vrModalDesc');
      const extLink = document.getElementById('vrModalExternalLink');
      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = desc;
      if (extLink) extLink.href = vrUrl;
      if (vrIframe) vrIframe.src = vrUrl;
      openModal('vrModal');
      return;
    }

    const vidBtn = e.target.closest('[data-open-video]');
    if (vidBtn) {
      const title = vidBtn.getAttribute('data-video-title') || 'Video';
      const poster = vidBtn.getAttribute('data-video-poster') || '/img/videos/george-group-showroom.webp';
      const embedUrl = vidBtn.getAttribute('data-video-embed') || '';
      const mp4Url = vidBtn.getAttribute('data-video-src') || '';
      const desc = vidBtn.getAttribute('data-video-desc') || '';
      const credit = vidBtn.getAttribute('data-video-credit') || '';
      const creditUrl = vidBtn.getAttribute('data-video-credit-url') || '';

      const titleEl = document.getElementById('aboutVideoTitle');
      const descEl = document.getElementById('aboutVideoDesc');
      const creditWrap = document.getElementById('aboutVideoCreditWrap');
      const creditLink = document.getElementById('aboutVideoCreditLink');
      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = desc;
      if (creditWrap && creditLink) {
        if (credit && creditUrl) {
          creditLink.textContent = credit;
          creditLink.href = creditUrl;
          creditWrap.hidden = false;
        } else {
          creditWrap.hidden = true;
        }
      }

      if (embedUrl && ytIframe) {
        if (mp4Player) {
          mp4Player.pause();
          mp4Player.removeAttribute('src');
          mp4Player.load();
          mp4Player.hidden = true;
        }
        ytIframe.hidden = false;
        ytIframe.src = embedUrl;
      } else if (mp4Player && mp4Url) {
        if (ytIframe) {
          ytIframe.src = 'about:blank';
          ytIframe.hidden = true;
        }
        mp4Player.hidden = false;
        mp4Player.setAttribute('poster', poster);
        mp4Player.src = mp4Url;
        mp4Player.load();
        mp4Player.currentTime = 0;
        mp4Player.play().catch(() => {});
      }
      openModal('aboutVideoModal');
      return;
    }

    if (e.target.classList.contains('modal-backdrop')) {
      resetMediaModals();
    }
  });

  document.getElementById('closeVrModalBtn')?.addEventListener('click', () => {
    resetMediaModals();
    closeModal('vrModal');
  });
  document.getElementById('closeAboutVideoBtn')?.addEventListener('click', () => {
    resetMediaModals();
    closeModal('aboutVideoModal');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (vrModal?.classList.contains('open') || document.getElementById('aboutVideoModal')?.classList.contains('open'))) {
      resetMediaModals();
    }
  });

  const filterBar = document.getElementById('videoFilterBar');
  const countEl = document.getElementById('videoCountStatus');
  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-video-filter]');
      if (!btn) return;
      const f = btn.getAttribute('data-video-filter');
      filterBar.querySelectorAll('[data-video-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      let visible = 0;
      document.querySelectorAll('[data-video-cat]').forEach((card) => {
        const show = f === 'all' || card.getAttribute('data-video-cat') === f;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) {
        countEl.textContent = `${visible} ${visible === 1 ? 'video' : 'videos'}`;
      }
    });
  }
}

function initAboutVideoHero() {
  const ambient = document.getElementById('heroAmbientVideo') || document.getElementById('showroomHeroVideo');
  const toggleBtn = document.getElementById('toggleAmbientVideoBtn');
  const openBtn = document.getElementById('openVideoReelBtn');
  const modal = document.getElementById('videoReelModal');
  const backdrop = document.getElementById('videoReelBackdrop');
  const closeBtn = document.getElementById('closeVideoReelBtn');
  const modalVideo = document.getElementById('modalReelVideo');
  const playPauseBtn = document.getElementById('reelPlayPauseBtn');
  const muteBtn = document.getElementById('reelMuteBtn');
  const seekBar = document.getElementById('reelSeekBar');
  const timeDisplay = document.getElementById('reelTimeDisplay');
  if (!ambient || !modal || !modalVideo) return;

  const isShowroomHero = ambient.id === 'showroomHeroVideo';
  const playLabel = isShowroomHero ? 'Play Video' : 'Play Reel';
  const pauseLabel = isShowroomHero ? 'Pause Video' : 'Pause Reel';

  let userPaused = false;
  const reduced = prefersReducedMotion();
  if (reduced) {
    ambient.pause();
    if (toggleBtn) {
      toggleBtn.textContent = playLabel;
      toggleBtn.setAttribute('aria-pressed', 'true');
    }
  }

  toggleBtn?.addEventListener('click', () => {
    if (ambient.paused) {
      userPaused = false;
      ambient.play().catch(() => {});
      toggleBtn.textContent = pauseLabel;
      toggleBtn.setAttribute('aria-pressed', 'false');
    } else {
      userPaused = true;
      ambient.pause();
      toggleBtn.textContent = playLabel;
      toggleBtn.setAttribute('aria-pressed', 'true');
    }
  });

  const closeReel = () => {
    modalVideo.pause();
    modal.hidden = true;
    document.body.style.overflow = '';
    if (!userPaused && !reduced) ambient.play().catch(() => {});
  };

  openBtn?.addEventListener('click', () => {
    ambient.pause();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalVideo.currentTime = 0;
    modalVideo.muted = false;
    modalVideo.play().catch(() => { modalVideo.muted = true; modalVideo.play().catch(() => {}); });
  });
  closeBtn?.addEventListener('click', closeReel);
  backdrop?.addEventListener('click', closeReel);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeReel(); });

  playPauseBtn?.addEventListener('click', () => {
    if (modalVideo.paused) modalVideo.play().catch(() => {});
    else modalVideo.pause();
    playPauseBtn.textContent = modalVideo.paused ? 'Play' : 'Pause';
  });
  muteBtn?.addEventListener('click', () => {
    modalVideo.muted = !modalVideo.muted;
    muteBtn.textContent = modalVideo.muted ? 'Muted' : 'Sound On';
  });
  seekBar?.addEventListener('input', () => {
    if (Number.isFinite(modalVideo.duration) && modalVideo.duration > 0) {
      modalVideo.currentTime = (parseFloat(seekBar.value) / 100) * modalVideo.duration;
    }
  });
  modalVideo.addEventListener('timeupdate', () => {
    if (Number.isFinite(modalVideo.duration) && modalVideo.duration > 0 && seekBar) {
      seekBar.value = String((modalVideo.currentTime / modalVideo.duration) * 100);
      if (timeDisplay) {
        const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
        timeDisplay.textContent = fmt(modalVideo.currentTime) + ' / ' + fmt(modalVideo.duration);
      }
    }
  });
}

function initAboutMaterialWorldsShowcase() {
  const track = document.getElementById('mwPinnedTrack');
  const stage = document.getElementById('mwStickyStage');
  const centerCard = document.getElementById('mwCenterCard');
  if (!track || !stage || !centerCard) return;

  const counterEl = document.getElementById('mwCounterCurrent');
  const scrollCueEl = document.getElementById('mwScrollCue');
  const badgeEl = document.getElementById('mwDiscoverBadge');
  const bgLayers = Array.from(document.querySelectorAll('[data-mw-bg]'));
  const insetImgs = Array.from(document.querySelectorAll('[data-mw-inset]'));
  const titles = Array.from(document.querySelectorAll('.mw-slide-title'));
  const descs = Array.from(document.querySelectorAll('.mw-slide-desc'));
  const stepDots = Array.from(document.querySelectorAll('[data-mw-jump]'));
  const HREFS = [
    '/collections?collection=Stone%20%26%20Slabs',
    '/collections?collection=Kitchens%20%26%20Wardrobes',
    '/collections?collection=Furniture',
    '/collections?collection=Porcelain%20%26%20Tiles'
  ];
  const reduced = prefersReducedMotion();

  function applySlideState(idx, phase) {
    const safeIdx = Math.max(0, Math.min(3, idx));
    if (counterEl) counterEl.textContent = String(safeIdx + 1).padStart(2, '0');
    centerCard.setAttribute('href', HREFS[safeIdx]);
    if (scrollCueEl) scrollCueEl.textContent = safeIdx === 3 ? '( Continue )' : '( Keep Scrolling )';
    titles.forEach((el, i) => el.classList.toggle('is-active', i === safeIdx));
    descs.forEach((el, i) => el.classList.toggle('is-active', i === safeIdx));
    stepDots.forEach((btn, i) => btn.classList.toggle('is-active', i === safeIdx));

    const totalPhase = Math.max(0, Math.min(3, phase));
    for (let m = 1; m <= 3; m++) {
      const localP = Math.max(0, Math.min(1, totalPhase - (m - 1)));
      const bgLayer = bgLayers[m];
      const insetImg = insetImgs[m];
      if (bgLayer) {
        bgLayer.style.setProperty('--mw-bg-scale', (1.07 - 0.07 * localP).toFixed(4));
        if (localP >= 0.995) {
          bgLayer.classList.add('is-complete');
          bgLayer.style.setProperty('--mw-open', '101%');
        } else {
          bgLayer.classList.remove('is-complete');
          bgLayer.style.setProperty('--mw-open', (localP * 101).toFixed(2) + '%');
        }
      }
      if (insetImg) {
        insetImg.style.clipPath = 'inset(' + Math.max(0, (1 - localP) * 100).toFixed(2) + '% 0 0 0)';
        insetImg.style.setProperty('--mw-inset-scale', (1.08 - 0.08 * localP).toFixed(4));
      }
    }
  }

  let targetProgress = 0;
  let smoothProgress = 0;
  let louverRaf = null;
  const computeTarget = () => {
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    return Math.max(0, Math.min(maxScroll, -rect.top)) / maxScroll;
  };
  const renderNorm = (norm) => {
    let segIndex = 3;
    let wipe = 0;
    if (norm < 0.81) {
      segIndex = Math.min(2, Math.floor(norm / 0.27));
      const u = Math.max(0, Math.min(1, (norm - segIndex * 0.27) / 0.27));
      if (u > 0.42) {
        const t = (u - 0.42) / 0.58;
        wipe = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }
    }
    applySlideState(Math.max(0, Math.min(3, segIndex + (wipe >= 0.5 ? 1 : 0))), segIndex + wipe);
  };
  const tickLouver = () => {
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
  };
  const kickLouver = () => {
    targetProgress = computeTarget();
    if (!louverRaf && !reduced) louverRaf = window.requestAnimationFrame(tickLouver);
  };

  if (!reduced) {
    targetProgress = computeTarget();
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
      const idx = Number(btn.getAttribute('data-mw-jump')) || 0;
      if (reduced) { applySlideState(idx, idx); return; }
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      window.scrollTo({ top: Math.round(trackTop + maxScroll * Math.min(0.98, idx * 0.27 + 0.02) + 4), behavior: 'smooth' });
    });
  });

  if (badgeEl && !reduced) {
    centerCard.addEventListener('mousemove', (e) => {
      const r = (document.getElementById('mwInsetFrame') || centerCard).getBoundingClientRect();
      const x = Math.max(-r.width * 0.25, Math.min(r.width * 0.25, (e.clientX - (r.left + r.width / 2)) * 0.4));
      const y = Math.max(-r.height * 0.25, Math.min(r.height * 0.25, (e.clientY - (r.top + r.height / 2)) * 0.4));
      badgeEl.style.transform = 'translate(calc(-50% + ' + x.toFixed(1) + 'px), calc(-50% + ' + y.toFixed(1) + 'px))';
    });
    centerCard.addEventListener('mouseleave', () => {
      badgeEl.style.transform = 'translate(-50%, -50%)';
    });
  }
}

function initShowroomGallery() {
  const filterBar = document.getElementById('showroomFilterBar');
  const countEl = document.getElementById('showroomCountStatus');
  const stageImg = document.getElementById('showroomStageImg');
  const stageCount = document.getElementById('showroomStageCount');
  const stageCategory = document.getElementById('showroomStageCategory');
  const stageTitle = document.getElementById('showroomStageTitle');
  const stageDesc = document.getElementById('showroomStageDesc');
  const stageVideoBtn = document.getElementById('showroomStageVideoBtn');
  const stageBriefBtn = document.getElementById('showroomStageBriefBtn');
  const cards = Array.from(document.querySelectorAll('[data-showroom-cat]'));

  if (filterBar && cards.length) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-showroom-filter]');
      if (!btn) return;
      const f = btn.getAttribute('data-showroom-filter');
      filterBar.querySelectorAll('[data-showroom-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      let visible = 0;
      cards.forEach((card) => {
        const cats = (card.getAttribute('data-showroom-cat') || '').split(/\s+/);
        const show = f === 'all' || cats.includes(f);
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) {
        countEl.textContent = `${visible} ${visible === 1 ? 'showroom zone' : 'showroom zones'}`;
      }
    });
  }

  document.addEventListener('click', (e) => {
    const selBtn = e.target.closest('[data-select-bay]');
    if (!selBtn) return;
    const title = selBtn.getAttribute('data-bay-title') || '';
    const desc = selBtn.getAttribute('data-bay-desc') || '';
    const img = selBtn.getAttribute('data-bay-img') || '';
    const cat = selBtn.getAttribute('data-bay-category') || 'Showroom Zone';
    const index = selBtn.getAttribute('data-bay-index') || '01 / 19';
    const videoId = selBtn.getAttribute('data-bay-video') || '';
    const briefLabel = selBtn.getAttribute('data-bay-brief') || title;

    if (stageImg && img) {
      stageImg.src = img;
      stageImg.alt = title;
    }
    if (stageCount) stageCount.textContent = index;
    if (stageCategory) stageCategory.textContent = cat;
    if (stageTitle) stageTitle.textContent = title;
    if (stageDesc) stageDesc.textContent = desc;
    if (stageBriefBtn && briefLabel) {
      stageBriefBtn.setAttribute('data-toggle-brief', briefLabel);
    }
    if (stageVideoBtn) {
      if (videoId) {
        stageVideoBtn.hidden = false;
        stageVideoBtn.setAttribute('data-video-embed', `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`);
        stageVideoBtn.setAttribute('data-video-title', title);
        stageVideoBtn.setAttribute('data-video-poster', img);
        stageVideoBtn.setAttribute('data-video-desc', desc);
      } else {
        stageVideoBtn.hidden = true;
      }
    }
    document.getElementById('showroomStageCard')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

export function initAboutPage() {
  initAboutVideoHero();
  initAboutMaterialWorldsShowcase();
  initAboutGallery();
  initShowroomGallery();
  initVrAndVideoModals();

  const wordTargets = Array.from(document.querySelectorAll('.studio-trade [data-word-reveal]'));
  const applyWords = () => wordTargets.forEach((el) => { delete el.dataset.rawWordText; initScrollWordReveal(el); });
  applyWords();
  document.addEventListener('fl:langchange', applyWords);

  if (!prefersReducedMotion()) {
    ['#governance .ed-governance-list'].forEach((sel) => {
      const c = document.querySelector(sel);
      if (!c) return;
      const items = Array.from(c.querySelectorAll('[data-motion-reveal]'));
      if (!items.length) return;
      inView(c, () => {
        const anim = animate(items, { opacity: 1, y: 0 }, { delay: stagger(0.07), duration: 0.6, ease: EASE_ARCH });
        if (anim && anim.finished) anim.finished.then(() => items.forEach((el) => { el.style.willChange = 'auto'; }));
      }, { amount: 0.1 });
    });
  }
}
