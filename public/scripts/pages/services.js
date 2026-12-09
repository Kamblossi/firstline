import { isInBrief, toggleBriefItem } from '../core/brief-store.js';
import { dispatchWhatsApp, esc, state } from '../core/shared.js';
import { HEALTHCARE_PACKAGES, PILLARS } from './services-data.js';

function renderPillar(key) {
  const data = PILLARS[key];
  const stage = document.getElementById('pillarStage');
  if (!data || !stage) return;
  state.activePillar = key;

  document.querySelectorAll('.pillar-tab').forEach((btn) => {
    const active = btn.getAttribute('data-pillar') === key;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  const targetHref = document.getElementById('boqForm') ? '#contact' : '/brief';
  stage.innerHTML =
    '<div class="pillar-media img-box">' +
      '<img src="' + esc(data.img) + '" alt="' + esc(data.title) + '" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' +
      '<span class="pillar-tag">' + esc(data.tag) + '</span>' +
    '</div>' +
    '<div class="pillar-content">' +
      '<div>' +
        '<span class="eyebrow">' + esc(data.eyebrow) + '</span>' +
        '<h3>' + esc(data.title) + '</h3>' +
        '<p>' + esc(data.desc) + '</p>' +
        '<ul class="checklist">' +
          data.points.map((pt) => '<li>' + esc(pt) + '</li>').join('') +
        '</ul>' +
      '</div>' +
      '<div class="pillar-meta">' +
        '<div class="pillar-meta-group">' +
          '<div><small>Execution Window</small><strong>' + esc(data.timeline) + '</strong></div>' +
          '<div><small>Verification Standard</small><strong>' + esc(data.standard) + '</strong></div>' +
        '</div>' +
        '<a href="' + targetHref + '" class="btn btn-primary btn-sm">' + esc(data.cta) + ' &rarr;</a>' +
      '</div>' +
    '</div>';
}

function renderHealthcareGrid() {
  const grid = document.getElementById('healthcareGrid');
  if (!grid) return;

  grid.innerHTML = HEALTHCARE_PACKAGES.map((pkg, idx) => {
    const added = isInBrief(pkg.briefLabel);
    return (
      '<article class="hc-card ' + (added ? 'in-brief' : '') + '">' +
        '<div>' +
          '<div class="hc-card-media img-box">' +
            '<img src="' + esc(pkg.img) + '" alt="' + esc(pkg.title) + '" loading="lazy" onerror="this.style.opacity=\'0\'; this.onerror=null;" />' +
          '</div>' +
          '<div class="hc-card-body">' +
            '<span class="hc-card-tag">' + esc(pkg.badge) + '</span>' +
            '<h4>' + esc(pkg.title) + '</h4>' +
            '<p>' + esc(pkg.desc) + '</p>' +
            '<div class="tag-row">' +
              (pkg.tags || pkg.points || []).slice(0, 3).map((t) => '<span class="mini-tag mini-tag-clinical">' + esc(t) + '</span>').join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="hc-card-foot">' +
          '<button type="button" class="btn btn-sm ' + (added ? 'btn-added' : 'btn-clinical') + '" data-toggle-hc="' + idx + '">' +
            (added ? 'Added to Brief &#10003;' : '+ Add Hospital Package to Brief') +
          '</button>' +
        '</div>' +
      '</article>'
    );
  }).join('');
}

export function initServicesPage() {
  renderPillar('design');
  renderHealthcareGrid();

  document.addEventListener('click', (e) => {
    const pillarBtn = e.target.closest('[data-pillar]');
    if (pillarBtn) {
      renderPillar(pillarBtn.getAttribute('data-pillar'));
      return;
    }
    const hcBtn = e.target.closest('[data-toggle-hc]');
    if (hcBtn) {
      const idx = Number(hcBtn.getAttribute('data-toggle-hc'));
      const pkg = HEALTHCARE_PACKAGES[idx];
      if (pkg) {
        toggleBriefItem(pkg.briefLabel);
        renderHealthcareGrid();
      }
    }
  });

  const reqHospBtn = document.getElementById('reqHospitalProposalBtn');
  if (reqHospBtn) {
    reqHospBtn.addEventListener('click', () => {
      toggleBriefItem('Hospital & Healthcare Turnkey Fit-Out Proposal (Clinical + Medical Furniture + Non-Medical)');
      window.location.href = '/brief';
    });
  }

  const tourBtn = document.getElementById('tourCtaBtn');
  if (tourBtn) {
    tourBtn.addEventListener('click', () => {
      dispatchWhatsApp('Hello Firstline Interiors, I would like to request the 5-Day China Factory Sourcing Tour Itinerary (Foshan / Guangzhou / Shenzhen).');
    });
  }
}
