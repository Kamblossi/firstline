import { addBriefItem } from '../core/brief-store.js';
import { EASE_ARCH, animate, inView, prefersReducedMotion, stagger } from '../core/motion.js';
import { dispatchWhatsApp, initElementisMotion, showToast } from '../core/shared.js';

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

function initQuickSkuDesk() {
  const form = document.getElementById('quickSkuForm');
  const codeInput = document.getElementById('quickSkuCode');
  const catSelect = document.getElementById('quickSkuCategory');
  const dimInput = document.getElementById('quickSkuDim');
  const waBtn = document.getElementById('quickSkuWaBtn');
  if (!form || !codeInput || !catSelect || !dimInput) return;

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
    const label = '[' + code + '] ' + cat + (dim ? ' (' + dim + ')' : '');
    addBriefItem(label);
    codeInput.value = '';
    dimInput.value = '';
  });

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const code = codeInput.value.trim() || 'General Series';
      const cat = catSelect.value || 'Architectural Specification';
      const dim = dimInput.value.trim() || 'Standard Dimensions';
      const msg = [
        '*FIRSTLINE INTERIORS — WHITE-LABEL SPEC SHEET REQUEST*',
        'Series / SKU: ' + code,
        'Category: ' + cat,
        'Dimensions / Finish: ' + dim
      ].join('\n');
      dispatchWhatsApp(msg);
    });
  }
}

function initCorporateEstimator() {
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

    return {
      container,
      total,
      savings: savingsMap[est.tier] || '25%–40%',
      bars: [w1, w2, w3, w4]
    };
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

  if (presetGroup) {
    presetGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-est-preset]');
      if (!btn) return;
      est.area = Number(btn.getAttribute('data-est-preset')) || 360;
      slider.value = String(est.area);
      render();
    });
  }

  if (loadBtn) {
    loadBtn.addEventListener('click', () => {
      const plan = computePlan();
      const summary =
        'Turnkey Estimator Plan — ' +
        (SECTOR_LABELS[est.sector] || est.sector) +
        ' · ' +
        est.area +
        ' m² · ' +
        (TIER_LABELS[est.tier] || est.tier) +
        ' [' +
        plan.container +
        ', ' +
        plan.total +
        ' Weeks]';
      addBriefItem(summary);
      window.location.href = '/brief';
    });
  }

  render();
}

function initCorporateMotion() {
  if (prefersReducedMotion()) return;

  const groups = [
    '#identity .corp-vm-grid',
    '#identity .corp-pillars-grid',
    '#sectors .corp-sectors-grid',
    '#ecosystem .corp-eco-grid',
    '#estimator .corp-stages-list',
    '#commercial .corp-terms-grid'
  ];

  groups.forEach((sel) => {
    const container = document.querySelector(sel);
    if (!container) return;
    const items = Array.from(container.querySelectorAll('[data-motion-reveal]'));
    if (!items.length) return;

    inView(container, () => {
      const anim = animate(
        items,
        { opacity: 1, y: 0 },
        { delay: stagger(0.06), duration: 0.6, ease: EASE_ARCH }
      );
      if (anim && anim.finished) {
        anim.finished.then(() => {
          items.forEach((el) => { el.style.willChange = 'auto'; });
        });
      }
    }, { amount: 0.08 });
  });

  document.querySelectorAll('#sectors .corp-hospital-spotlight[data-motion-reveal], #commercial .corp-tour-banner[data-motion-reveal]').forEach((el) => {
    inView(el, () => {
      const anim = animate(el, { opacity: 1, y: 0 }, { duration: 0.65, ease: EASE_ARCH });
      if (anim && anim.finished) {
        anim.finished.then(() => { el.style.willChange = 'auto'; });
      }
    }, { amount: 0.1 });
  });
}

export async function initHomePage() {
  initBrandIntroPreloader();
  initElementisMotion();
  initQuickSkuDesk();
  initCorporateEstimator();
  initCorporateMotion();

  const tourBtn = document.getElementById('requestTourBtn');
  if (tourBtn) {
    tourBtn.addEventListener('click', () => {
      addBriefItem('Guided 5-Day Foshan & Guangzhou Factory Sourcing Tour [TOUR-5D]');
      window.location.href = '/brief?scope=turnkey';
    });
  }
}
