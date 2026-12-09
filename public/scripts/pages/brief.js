import { submitInquiry, uploadBriefFile } from '../core/api-client.js';
import { addBriefItem, onBriefChange } from '../core/brief-store.js';
import {
  CONFIG,
  copyTextSafely,
  dispatchWhatsApp,
  downloadBriefTxt,
  esc,
  showToast,
  state
} from '../core/shared.js';

const BOQ_RATES = [
  { item: 'Custom Interior Flush/Feature Door (2.4m–3.0m)', unit: 'Per Leaf + Frame', rate: 'KES 48,000 – 145,000' },
  { item: 'WPC / PET-G Wall Cladding & Acoustic Panels', unit: 'Per Sq. Meter (Supply & Fix)', rate: 'KES 4,200 – 11,500' },
  { item: 'Large-Format Porcelain & Travertino Slabs (1200×2400)', unit: 'Per Sq. Meter', rate: 'KES 6,800 – 18,500' },
  { item: 'Hospital Anti-Microbial Vinyl / Cleanroom Wall Cladding', unit: 'Per Sq. Meter (Installed)', rate: 'KES 5,800 – 13,200' },
  { item: 'Executive Modular Kitchen & Wardrobe Joinery', unit: 'Per Linear Meter', rate: 'KES 65,000 – 160,000' }
];

function renderEstimatorBoqRates() {
  const host = document.getElementById('boqRateGrid');
  if (!host) return;
  host.innerHTML = BOQ_RATES.map((r) => {
    const briefLabel = r.item + ' (' + r.rate + ' · ' + r.unit + ')';
    return (
      '<article class="boq-rate-card">' +
        '<strong>' + esc(r.item) + '</strong>' +
        '<small>' + esc(r.unit) + '</small>' +
        '<div class="rate-price">' + esc(r.rate) + '</div>' +
        '<button type="button" class="btn btn-sm btn-outline" data-rate-brief="' + esc(briefLabel) + '">Add to Project Brief</button>' +
      '</article>'
    );
  }).join('');
}

function updateEstimator() {
  const sectorEl = document.getElementById('estSector');
  const sqmEl = document.getElementById('estSqm');
  const tierEl = document.getElementById('estTier');
  if (!sectorEl || !sqmEl || !tierEl) return;

  const sector = sectorEl.value;
  const sqm = Number(sqmEl.value) || 280;
  const tier = tierEl.value;
  const checks = Array.from(document.querySelectorAll('.est-cat:checked')).map((c) => c.value);

  const sqmValEl = document.getElementById('estSqmVal');
  if (sqmValEl) sqmValEl.textContent = sqm.toLocaleString() + ' SQM';

  const sectorBase = { residential: 8, hospitality: 11, healthcare: 14, commercial: 9 }[sector] || 9;
  const cbm = Math.max(12, Math.round((sqm * (0.045 + checks.length * 0.019)) * (tier === 'signature' ? 1.15 : 1)));
  const container = cbm <= 28 ? '1 × 20ft GP' : cbm <= 66 ? '1 × 40ft HQ' : Math.ceil(cbm / 64) + ' × 40ft HQ';
  const prodWeeks = (tier === 'signature' ? 5 : 4) + (sector === 'healthcare' ? 2 : 0) + (checks.length >= 4 ? 1 : 0);
  const transitWeeks = 5;
  const siteWeeks = Math.max(3, Math.round(sqm / 120) + (sector === 'healthcare' ? 2 : 0));
  const totalWeeks = prodWeeks + transitWeeks + siteWeeks;

  const prodEl = document.getElementById('estProd');
  const seaEl = document.getElementById('estSea');
  const siteEl = document.getElementById('estSite');
  const prodBar = document.getElementById('estProdBar');
  const seaBar = document.getElementById('estSeaBar');
  const siteBar = document.getElementById('estSiteBar');
  if (prodEl) prodEl.textContent = prodWeeks + ' Wks';
  if (seaEl) seaEl.textContent = transitWeeks + ' Wks';
  if (siteEl) siteEl.textContent = siteWeeks + ' Wks';
  if (prodBar) prodBar.style.width = Math.round((prodWeeks / totalWeeks) * 100) + '%';
  if (seaBar) seaBar.style.width = Math.round((transitWeeks / totalWeeks) * 100) + '%';
  if (siteBar) siteBar.style.width = Math.round((siteWeeks / totalWeeks) * 100) + '%';

  const outTotal = document.getElementById('estTotalOut');
  const outCont = document.getElementById('estContainerOut');
  const outCbm = document.getElementById('estCbmOut');
  const outSave = document.getElementById('estSavingsOut');
  if (outTotal) outTotal.textContent = totalWeeks + '–' + (totalWeeks + 2) + ' Weeks';
  if (outCont) outCont.textContent = container;
  if (outCbm) outCbm.textContent = cbm + ' CBM';
  if (outSave) outSave.textContent = (sectorBase * 3) + '–' + (sectorBase * 3 + 12) + '%';

  const hidden = document.getElementById('estimatorHidden');
  if (hidden) {
    hidden.value = sector.toUpperCase() + ' | ' + sqm + ' SQM | ' + tier.toUpperCase() + ' | ' + container + ' (~' + cbm + ' CBM) | ' + totalWeeks + ' Wks | ' + (checks.join(', ') || 'Full Turnkey');
  }
}

function buildBriefText(ref, name, phone, email, loc, scope, fileName, notes) {
  const estSummary = (document.getElementById('estimatorHidden') && document.getElementById('estimatorHidden').value) || 'Not configured';
  const lines = [
    '====================================================',
    'FIRSTLINE INTERIORS — PROJECT BRIEF & BOQ INQUIRY',
    CONFIG.tagline,
    'Tel/WA: +254 725 366 284 / +254 711 647 056 / +254 714 000 692',
    'Email : ' + CONFIG.email,
    '====================================================',
    'Reference   : ' + ref,
    'Submitted   : ' + new Date().toLocaleString(),
    'Client      : ' + name,
    'Phone / WA  : ' + phone,
    'Email       : ' + email,
    'Location    : ' + loc,
    'Scope       : ' + scope,
    'Estimator   : ' + estSummary,
    'Attachment  : ' + (fileName || 'None attached') + (state.uploadedFileUrl ? ' (' + state.uploadedFileUrl + ')' : ''),
    '----------------------------------------------------',
    'SELECTED MATERIALS, LOOKS & HOSPITAL SYSTEMS (' + state.briefItems.length + '):'
  ];
  if (state.briefItems.length === 0) {
    lines.push('  - General Turnkey Consultation Requested');
  } else {
    state.briefItems.forEach((item, i) => lines.push('  ' + String(i + 1).padStart(2, '0') + '. ' + item));
  }
  lines.push('----------------------------------------------------');
  lines.push('PROJECT NOTES:');
  lines.push(notes || 'No additional notes provided.');
  lines.push('====================================================');
  return lines.join('\n');
}

function buildQuickWhatsAppMessage() {
  const est = (document.getElementById('estimatorHidden') && document.getElementById('estimatorHidden').value) || '';
  const lines = [
    '*FIRSTLINE INTERIORS — PROJECT BRIEF*',
    'Items Selected (' + state.briefItems.length + '):'
  ];
  if (state.briefItems.length === 0) {
    lines.push('- General Turnkey Design, Supply & Fix Consultation');
  } else {
    state.briefItems.forEach((item, i) => lines.push((i + 1) + '. ' + item));
  }
  if (est) lines.push('\nEstimator: ' + est);
  return lines.join('\n');
}

export function initBriefPage() {
  renderEstimatorBoqRates();
  updateEstimator();

  onBriefChange(() => {});

  ['estSector', 'estSqm', 'estTier'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateEstimator);
    if (el) el.addEventListener('change', updateEstimator);
  });
  document.querySelectorAll('.est-cat').forEach((el) => el.addEventListener('change', updateEstimator));

  document.addEventListener('click', (e) => {
    const rateBtn = e.target.closest('[data-rate-brief]');
    if (rateBtn) {
      addBriefItem(rateBtn.getAttribute('data-rate-brief'));
    }
  });

  const estAddBtn = document.getElementById('estAddBtn');
  if (estAddBtn) {
    estAddBtn.addEventListener('click', () => {
      const est = document.getElementById('estimatorHidden') && document.getElementById('estimatorHidden').value;
      if (est) addBriefItem('Estimator Spec — ' + est);
    });
  }

  const estWaBtn = document.getElementById('estWaBtn');
  if (estWaBtn) {
    estWaBtn.addEventListener('click', () => {
      const est = (document.getElementById('estimatorHidden') && document.getElementById('estimatorHidden').value) || '';
      dispatchWhatsApp('*FIRSTLINE INTERIORS — CONTAINER & TIMELINE ESTIMATE*\n' + est + '\nPlease advise on direct factory allocation.');
    });
  }

  const deskWaBtn = document.getElementById('deskWaBtn');
  if (deskWaBtn) deskWaBtn.addEventListener('click', () => dispatchWhatsApp(buildQuickWhatsAppMessage()));

  const fileInput = document.getElementById('fileInput');
  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      const nameEl = document.getElementById('fileName');
      state.uploadedFileUrl = '';
      state.uploadedFileName = '';
      if (!file) {
        if (nameEl) nameEl.textContent = 'Attach PDF, DWG, XLSX or Site Photo (Optional)';
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        if (nameEl) nameEl.textContent = 'File exceeds 8 MB limit. Choose a smaller PDF or image.';
        e.target.value = '';
        showToast('File must be 8 MB or smaller.');
        return;
      }
      const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
      if (!allowedTypes.has((file.type || '').toLowerCase())) {
        if (nameEl) nameEl.textContent = 'Unsupported format — upload JPEG, PNG, WebP, or PDF.';
        e.target.value = '';
        showToast('Allowed file types: JPEG, PNG, WebP, or PDF.');
        return;
      }

      if (nameEl) nameEl.textContent = 'Uploading: ' + file.name + '...';
      try {
        const data = await uploadBriefFile(file);
        state.uploadedFileUrl = data.url;
        state.uploadedFileName = file.name;
        if (nameEl) nameEl.textContent = 'Uploaded: ' + file.name;
        showToast('File uploaded to Firstline Cloud.');
      } catch (err) {
        state.uploadedFileUrl = '';
        state.uploadedFileName = '';
        if (nameEl) nameEl.textContent = 'Upload failed — try again or attach via WhatsApp.';
        showToast(err.message || 'Upload failed.');
      }
    });
  }

  const form = document.getElementById('boqForm');
  let latestBriefText = '';
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('formError');
      if (errBox) errBox.style.display = 'none';

      const name = document.getElementById('fName').value.trim();
      const phone = document.getElementById('fPhone').value.trim();
      const email = document.getElementById('fEmail').value.trim();
      const loc = document.getElementById('fLocation').value.trim();
      const scope = document.getElementById('fScope').value;
      const notes = document.getElementById('fNotes').value.trim();
      const fileEl = document.getElementById('fileInput');
      const fileName = state.uploadedFileName || (fileEl && fileEl.files && fileEl.files[0] ? fileEl.files[0].name : '');

      if (!name || !phone || !email || !loc) {
        if (errBox) {
          errBox.textContent = 'Please complete your Name, Phone / WhatsApp, Email, and Project Location to generate your Project Brief.';
          errBox.style.display = 'block';
        }
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      const ref = 'FL-' + String(Math.floor(100000 + Math.random() * 900000));
      latestBriefText = buildBriefText(ref, name, phone, email, loc, scope, fileName, notes);

      try {
        await submitInquiry({
          ref,
          name,
          phone,
          email,
          location: loc,
          scope,
          selected_brief_items: state.briefItems.join(' | '),
          estimator_summary: (document.getElementById('estimatorHidden') && document.getElementById('estimatorHidden').value) || '',
          notes,
          attachment_name: fileName,
          attachment_url: state.uploadedFileUrl || ''
        });
      } catch (err) {
        if (submitBtn) submitBtn.disabled = false;
        if (errBox) {
          errBox.textContent = err.message || 'Could not submit inquiry. Please try again.';
          errBox.style.display = 'block';
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = false;
      form.style.display = 'none';
      const rc = document.getElementById('receiptCard');
      const rPre = document.getElementById('receiptPre');
      const rRef = document.getElementById('receiptRef');
      if (rc) rc.style.display = 'block';
      if (rPre) rPre.textContent = latestBriefText;
      if (rRef) rRef.textContent = 'Reference: ' + ref;
      showToast('Project Brief submitted (' + ref + ')');
    });
  }

  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };
  bind('receiptCopyBtn', () => copyTextSafely(latestBriefText));
  bind('receiptDownloadBtn', () => downloadBriefTxt(latestBriefText));
  bind('receiptWaBtn', () => dispatchWhatsApp(latestBriefText));
  bind('receiptResetBtn', () => {
    const rc = document.getElementById('receiptCard');
    if (rc) rc.style.display = 'none';
    if (form) {
      form.style.display = 'block';
      form.reset();
    }
    const fn = document.getElementById('fileName');
    if (fn) fn.textContent = 'Attach PDF, DWG, XLSX or Site Photo (Optional)';
    state.uploadedFileUrl = '';
    state.uploadedFileName = '';
  });
}
