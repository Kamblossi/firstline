import { addBriefItem } from '../core/brief-store.js';
import { t } from '../core/i18n.js';
import { EASE_ARCH, animate, hover, inView, prefersReducedMotion, scroll, stagger } from '../core/motion.js';
import { esc } from '../core/shared.js';

const DIVISIONS = {
  hospitality: {
    kickerKey: 'srv.div.d1.kicker',
    defaultKicker: 'Hospitality & Resort Architecture',
    titleKey: 'srv.div.d1.title',
    defaultTitle: 'Hospitality FF&E, OS&E & Public-Area Millwork',
    descKey: 'srv.div.d1.desc',
    defaultDesc: 'Turnkey guestroom furniture packages, acoustic corridor wall treatments, fire-rated entry doors, lobby joinery, and UV-resistant outdoor contract collections engineered for urban business hotels and coastal resorts.',
    img: '/img/divisions/hospitality-ffe.jpg',
    standards: [
      'FR-rated contract upholstery & timber cores',
      'Marine-grade 316 hardware for coastal resorts',
      'Acoustic corridor & suite ratings (STC 45+)',
      'Room-by-room sequenced container crating'
    ]
  },
  healthcare: {
    kickerKey: 'srv.div.d2.kicker',
    defaultKicker: 'Clinical & Institutional Compliance',
    titleKey: 'srv.div.d2.title',
    defaultTitle: 'Healthcare & Clean-Environment Surfaces',
    descKey: 'srv.div.d2.desc',
    defaultDesc: 'Non-porous antimicrobial wall cladding, seamless welded vinyl flooring, hermetically sealed theatre doors, touchless infrared sanitary systems, and medical ward furniture unified under one procurement schedule.',
    img: '/img/divisions/healthcare-surfaces.jpg',
    standards: [
      'Antimicrobial B1 E0 WPC & HPL wall systems',
      'Seamless anti-static / welded vinyl floors',
      'Touchless IR clinical brassware & grab bars',
      'ICU, theatre & outpatient ward furniture'
    ]
  },
  corporate: {
    kickerKey: 'srv.div.d3.kicker',
    defaultKicker: 'Commercial & Workplace Engineering',
    titleKey: 'srv.div.d3.title',
    defaultTitle: 'Corporate & Acoustic Interiors',
    descKey: 'srv.div.d3.desc',
    defaultDesc: 'Executive boardroom joinery, double-glazed demountable acoustic partitions, modular workstation systems, and architectural linear lighting delivered to tight commercial handover milestones.',
    img: '/img/divisions/corporate-acoustic.jpg',
    standards: [
      'Double-glazed acoustic partition assemblies',
      'PET-G & timber slat acoustic ceiling baffles',
      'Integrated power/data boardroom millwork',
      'DALI / 0–10V architectural lighting packages'
    ]
  },
  residential: {
    kickerKey: 'srv.div.d4.kicker',
    defaultKicker: 'Private Villas & Penthouses',
    titleKey: 'srv.div.d4.title',
    defaultTitle: 'Bespoke Residential Millwork & Architectural Stone',
    descKey: 'srv.div.d4.desc',
    defaultDesc: 'Custom Italian-style modular kitchens, walk-in wardrobes with integrated 3000K lighting, book-matched marble and quartzite slabs, flush solid-core doors, and curated signature lighting.',
    img: '/img/divisions/residential-millwork.jpg',
    standards: [
      'Dry-laid book-matched natural stone slabs',
      'European soft-close architectural hardware',
      'Concealed-frame floor-to-ceiling timber doors',
      'Private 5-day Foshan & Guangzhou sign-off'
    ]
  }
};

function tr(key, fallback) {
  const val = t(key);
  return val && val !== key ? val : fallback;
}

function renderDivision(key) {
  const panel = document.getElementById('divisionPanel');
  const data = DIVISIONS[key];
  if (!panel || !data) return;

  document.querySelectorAll('.srv-div-tab').forEach((btn) => {
    const active = btn.getAttribute('data-division') === key;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  panel.innerHTML =
    '<div class="srv-div-panel-media">' +
      '<img src="' + esc(data.img) + '" alt="' + esc(tr(data.titleKey, data.defaultTitle)) + '" />' +
    '</div>' +
    '<div class="srv-div-panel-body">' +
      '<span class="ed-kicker ed-kicker-light">' + esc(tr(data.kickerKey, data.defaultKicker)) + '</span>' +
      '<h3>' + esc(tr(data.titleKey, data.defaultTitle)) + '</h3>' +
      '<p>' + esc(tr(data.descKey, data.defaultDesc)) + '</p>' +
      '<div class="srv-div-standards">' +
        data.standards.map((s) => '<span>&#8212; ' + esc(s) + '</span>').join('') +
      '</div>' +
      '<div style="margin-top:8px;">' +
        '<a href="/brief?scope=turnkey" class="btn btn-outline-light btn-sm">' + esc(tr('srv.div.cta', 'Discuss This Division →')) + '</a>' +
      '</div>' +
    '</div>';

  if (!prefersReducedMotion()) {
    const img = panel.querySelector('.srv-div-panel-media img');
    if (img) {
      animate(img, { opacity: [0, 1], scale: [1.03, 1] }, { duration: 0.45, ease: EASE_ARCH });
    }
  }
}

export function initServicesPage() {
  renderDivision('hospitality');
  initServicesEstimator();

  document.getElementById('requestTourBtn')?.addEventListener('click', () => {
    addBriefItem('Guided 5-Day Foshan & Guangzhou Factory Sourcing Tour [TOUR-5D]');
    window.location.href = '/brief?scope=turnkey';
  });

  if (!prefersReducedMotion()) {
    // 4-Stage Delivery Timeline vertical progress rule
    const stagesList = document.querySelector('.srv-stages-list');
    if (stagesList) {
      stagesList.style.position = 'relative';
      let rule = document.getElementById('timelineProgressRule');
      if (!rule) {
        rule = document.createElement('span');
        rule.id = 'timelineProgressRule';
        rule.className = 'srv-timeline-progress';
        rule.setAttribute('aria-hidden', 'true');
        stagesList.prepend(rule);
      }
      scroll(
        animate(rule, { scaleY: [0, 1] }, { ease: 'linear' }),
        { target: stagesList, offset: ['start center', 'end center'] }
      );
    }

    // 3 Engagement Models: hover border emphasis & arrow nudge
    document.querySelectorAll('.srv-model-card').forEach((card) => {
      const link = card.querySelector('.srv-model-link');
      hover(card, () => {
        animate(card, { borderColor: '#2B3530' }, { duration: 0.22, ease: EASE_ARCH });
        if (link) animate(link, { x: 5 }, { duration: 0.22, ease: EASE_ARCH });
        return () => {
          animate(card, { borderColor: 'rgba(43, 53, 48, 0.22)' }, { duration: 0.22, ease: EASE_ARCH });
          if (link) animate(link, { x: 0 }, { duration: 0.22, ease: EASE_ARCH });
        };
      });
    });

    ['#estimator .corp-stages-list', '#commercial .corp-terms-grid'].forEach((sel) => {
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

    const tourCard = document.querySelector('#commercial .corp-tour-card[data-motion-reveal]');
    if (tourCard) {
      inView(tourCard, () => {
        const anim = animate(tourCard, { opacity: 1, y: 0 }, { duration: 0.65, ease: EASE_ARCH });
        if (anim && anim.finished) {
          anim.finished.then(() => { tourCard.style.willChange = 'auto'; });
        }
      }, { amount: 0.1 });
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-division]');
    if (!btn) return;
    renderDivision(btn.getAttribute('data-division'));
  });
}

function initServicesEstimator() {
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
