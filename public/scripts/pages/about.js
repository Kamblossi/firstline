import { EASE_ARCH, animate, inView, initScrollWordReveal, prefersReducedMotion, stagger } from '../core/motion.js';
import { closeModal, openModal } from '../core/shared.js';

const FAQ_DATA = {
  about: [
    {
      q: 'What is Firstline Interiors (FirstLine Limited)?',
      a: 'Firstline Interiors, operated by FirstLine Limited, is an independent Kenyan interior architecture, direct-factory procurement, and turnkey fit-out contracting firm serving Nairobi, Mombasa, Kisumu, and East Africa.'
    },
    {
      q: 'Where is your Kenyan headquarters and showroom located?',
      a: 'Our corporate headquarters and material specification desk is at 48 East, Athi River, Mombasa Road, serving projects across Nairobi, Mombasa / Nyali, Kisumu, and the wider East African region.'
    },
    {
      q: 'How does Firstline eliminate multi-vendor friction?',
      a: 'One dedicated team owns architectural shop drawings, audited BOQs, Foshan & Guangzhou factory production, 3-stage QC, Port of Mombasa clearing, and on-site Kenyan installation under a single contract.'
    }
  ],
  products: [
    {
      q: 'Which architectural product categories do you supply direct from factory?',
      a: 'Nine core categories spanning 685+ verified spec pages and 7,955 live SKUs: Wall Panels & Ceilings, Porcelain Tiles & Slabs, Whole-Line Sanitary Ware, Kitchens & Wardrobes, Wooden & Metal Doors, Hotel & Hospitality Supplies, Modern Wall Art, 3D Textured Art, and Medical & Contract Furniture.'
    },
    {
      q: 'Do you supply compliant hospital and clinical interiors?',
      a: 'Yes. Our Healthcare & Hospitals Division supplies seamless antibacterial vinyl/epoxy floors, B1/E0 wall cladding, hermetic doors, touchless IR sensor taps (N-8001–N-8030), SUS 304 grab bars, and 3/5-function electric ICU beds.'
    },
    {
      q: 'Are electrical fixtures and LED systems calibrated for Kenya?',
      a: 'Yes. All LED mirrors, smart bidet toilets, hotel minibars, and 3000K indirect LED artwork profiles are factory-verified for 220–240V / 50Hz operation during Stage 2 pre-shipment QC.'
    }
  ],
  logistics: [
    {
      q: 'What are the typical container sizes and lead times?',
      a: 'Projects typically consolidate into 1 × 20ft GP Mixed Container (up to ~220 m²), 1 × 40ft High-Cube (~220–600 m²), or staged 40ft HC containers for larger developments, with total turnkey windows of 14–26 weeks.'
    },
    {
      q: 'What are the commercial and milestone payment terms?',
      a: 'Site visits, 3D design retainers, and sample kits are settled via M-Pesa STK Push, PesaLink, Visa/Mastercard, or official corporate M-Pesa Paybill. Procurement mobilization and turnkey milestones are settled via Corporate Bank Transfer / RTGS (KES or USD) against signed BOQs and proforma invoices.'
    },
    {
      q: 'Can clients visit factories in Foshan & Guangzhou?',
      a: 'Yes. Private villa owners, hotel investors, and hospital project directors can book our Hosted 5-Day Foshan & Guangzhou Factory Sourcing Tour for physical sample sign-off and direct factory floor inspection.'
    }
  ],
  quality: [
    {
      q: 'How does Firstline’s 3-Stage Pre-Shipment Quality Control work?',
      a: 'Every batch undergoes raw-material & shop-drawing verification, mid-production dimensional tolerance & moisture checks, and pre-loading finish inspection with export-grade protective crating before container sealing.'
    },
    {
      q: 'Do you handle installation and after-sales support in Kenya?',
      a: 'Yes. Our local Kenyan site engineers, specialist joiners, and stone masons execute full installation to architectural tolerances, concluding with formal snag clearance and local post-handover support.'
    }
  ]
};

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

function initAboutFaq() {
  const tabsEl = document.getElementById('aboutFaqTabs');
  const listEl = document.getElementById('aboutFaqList');
  if (!tabsEl || !listEl) return;

  function renderFaq(cat) {
    tabsEl.querySelectorAll('[data-faq-cat]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-faq-cat') === cat);
    });
    const rows = FAQ_DATA[cat] || FAQ_DATA.about;
    listEl.innerHTML = rows.map((row, idx) =>
      '<div class="about-faq-item">' +
        '<button type="button" class="about-faq-q" aria-expanded="' + (idx === 0 ? 'true' : 'false') + '">' +
          '<span>' + row.q + '</span><span>' + (idx === 0 ? '−' : '+') + '</span>' +
        '</button>' +
        '<div class="about-faq-a"' + (idx === 0 ? '' : ' hidden') + '>' + row.a + '</div>' +
      '</div>'
    ).join('');
  }

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-faq-cat]');
    if (btn) renderFaq(btn.getAttribute('data-faq-cat'));
  });

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.about-faq-q');
    if (!btn) return;
    const ans = btn.nextElementSibling;
    const isOpen = !ans.hidden;
    ans.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
    btn.lastElementChild.textContent = isOpen ? '+' : '−';
  });

  renderFaq('about');
}

function initVrAndVideoModals() {
  document.addEventListener('click', (e) => {
    const vrBtn = e.target.closest('[data-open-vr]');
    if (vrBtn) {
      const title = vrBtn.getAttribute('data-vr-title') || '360° VR Environment';
      const img = vrBtn.getAttribute('data-vr-img') || '/img/about/villa-feature.webp';
      const desc = vrBtn.getAttribute('data-vr-desc') || '';
      const titleEl = document.getElementById('vrModalTitle');
      const imgEl = document.getElementById('vrModalImg');
      const descEl = document.getElementById('vrModalDesc');
      if (titleEl) titleEl.textContent = title;
      if (imgEl) imgEl.src = img;
      if (descEl) descEl.textContent = desc;
      openModal('vrModal');
      return;
    }

    const vidBtn = e.target.closest('[data-open-video]');
    if (vidBtn) {
      const title = vidBtn.getAttribute('data-video-title') || 'Firstline Architectural Film';
      const poster = vidBtn.getAttribute('data-video-poster') || '/img/about/showroom-tour.webp';
      const titleEl = document.getElementById('aboutVideoTitle');
      const player = document.getElementById('aboutModalVideo');
      if (titleEl) titleEl.textContent = title;
      if (player) {
        player.setAttribute('poster', poster);
        player.currentTime = 0;
        player.play().catch(() => {});
      }
      openModal('aboutVideoModal');
    }
  });

  document.getElementById('closeVrModalBtn')?.addEventListener('click', () => closeModal('vrModal'));
  document.getElementById('closeAboutVideoBtn')?.addEventListener('click', () => {
    const player = document.getElementById('aboutModalVideo');
    if (player) player.pause();
    closeModal('aboutVideoModal');
  });

  const filterBar = document.getElementById('videoFilterBar');
  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-video-filter]');
      if (!btn) return;
      const f = btn.getAttribute('data-video-filter');
      filterBar.querySelectorAll('[data-video-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('[data-video-cat]').forEach((card) => {
        card.hidden = f !== 'all' && card.getAttribute('data-video-cat') !== f;
      });
    });
  }
}

function initAboutVideoHero() {
  const ambient = document.getElementById('heroAmbientVideo');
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

  let userPaused = false;
  const reduced = prefersReducedMotion();
  if (reduced) {
    ambient.pause();
    if (toggleBtn) {
      toggleBtn.textContent = 'Play Reel';
      toggleBtn.setAttribute('aria-pressed', 'true');
    }
  }

  toggleBtn?.addEventListener('click', () => {
    if (ambient.paused) {
      userPaused = false;
      ambient.play().catch(() => {});
      toggleBtn.textContent = 'Pause Reel';
      toggleBtn.setAttribute('aria-pressed', 'false');
    } else {
      userPaused = true;
      ambient.pause();
      toggleBtn.textContent = 'Play Reel';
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

export function initAboutPage() {
  initAboutVideoHero();
  initAboutMaterialWorldsShowcase();
  initAboutGallery();
  initAboutFaq();
  initVrAndVideoModals();

  const wordTargets = Array.from(document.querySelectorAll('.studio-trade [data-word-reveal]'));
  const applyWords = () => wordTargets.forEach((el) => { delete el.dataset.rawWordText; initScrollWordReveal(el); });
  applyWords();
  document.addEventListener('fl:langchange', applyWords);

  if (!prefersReducedMotion()) {
    ['#values .about-grid-2', '#governance .ed-governance-list', '#sectors .about-grid-2'].forEach((sel) => {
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
