import { fetchCatalog, submitInquiry, uploadBriefFile } from '../core/api-client.js';
import { onBriefChange, removeBriefIndex, syncBriefUI } from '../core/brief-store.js';
import { t } from '../core/i18n.js';
import { EASE_ARCH, animate, prefersReducedMotion, press } from '../core/motion.js';
import {
  CONFIG,
  copyTextSafely,
  dispatchWhatsApp,
  downloadBriefTxt,
  esc,
  showToast,
  state
} from '../core/shared.js';

const SCOPE_PARAM_MAP = {
  'supply-only': 'Supply-Only Specification',
  'design-supply': 'Design & Direct-Factory Supply',
  'turnkey': 'Full Turnkey Fit-Out'
};

function tr(key, fallback) {
  const val = t(key);
  return val && val !== key ? val : fallback;
}

function parseScheduleItem(raw) {
  const str = String(raw || '').trim();
  const skuMatch = str.match(/^\[([^\]]+)\]\s*(.+)$/);
  let sku = '';
  let rest = str;
  if (skuMatch) {
    sku = skuMatch[1].trim();
    rest = skuMatch[2].trim();
  }
  const qtyMatch = rest.match(/^(.*?)\s*×\s*(\d+)(\s*\([^)]+\))?$/);
  let name = rest;
  let qty = 1;
  let note = '';
  if (qtyMatch) {
    name = qtyMatch[1].trim();
    qty = Math.max(1, Number(qtyMatch[2]) || 1);
    note = (qtyMatch[3] || '').trim();
  }
  return { raw: str, sku, name, qty, note };
}

function formatScheduleItem(sku, name, qty, note) {
  const prefix = sku ? '[' + sku + '] ' : '';
  const qtyPart = qty > 1 ? ' × ' + qty : '';
  const notePart = note ? ' ' + note : '';
  return (prefix + name + qtyPart + notePart).trim();
}

function updateScheduleQty(idx, delta) {
  const raw = state.briefItems[idx];
  if (!raw) return;
  const parsed = parseScheduleItem(raw);
  const nextQty = Math.max(1, parsed.qty + delta);
  if (nextQty === parsed.qty) return;
  state.briefItems[idx] = formatScheduleItem(parsed.sku, parsed.name, nextQty, parsed.note);
  try {
    localStorage.setItem('fl_selected_brief_items', JSON.stringify(state.briefItems));
  } catch {}
  syncBriefUI();
  if (!prefersReducedMotion()) {
    const span = document.querySelector('.brf-sched-row[data-sched-idx="' + idx + '"] .brf-qty-stepper span');
    if (span) animate(span, { y: [8, 0], opacity: [0, 1] }, { duration: 0.2, ease: EASE_ARCH });
  }
}

function renderScheduleTable() {
  const wrap = document.getElementById('scheduleTableWrap');
  const countEl = document.getElementById('formBriefCount');
  if (countEl) countEl.textContent = String(state.briefItems.length);
  if (!wrap) return;

  if (state.briefItems.length === 0) {
    wrap.innerHTML =
      '<div class="brf-empty-schedule">' +
        esc(tr(
          'brf.sched.empty',
          'No specifications shortlisted yet. Upload an existing BOQ or architectural floorplan on the left, or browse the Specification Library to attach specific SKUs.'
        )) +
      '</div>';
    return;
  }

  const rateOnReq = tr('col.rateOnRequest', 'Rate on Request');
  const rowsHtml = state.briefItems.map((raw, idx) => {
    const parsed = parseScheduleItem(raw);
    const catalogMatch = parsed.sku && state.apiLoaded
      ? state.apiCatalog.find((r) => r.sku_code === parsed.sku)
      : null;
    const thumb = (catalogMatch && catalogMatch.image_url) ? catalogMatch.image_url : '/img/architectural-design.jpg';
    const rate = catalogMatch ? Number(catalogMatch.unit_price_kes || 0) : 0;
    const rateLabel = rate > 0
      ? 'KES ' + rate.toLocaleString('en-KE') + ' / ' + (catalogMatch.unit || 'Unit')
      : rateOnReq;

    return (
      '<div class="brf-sched-row" data-sched-idx="' + idx + '">' +
        '<div class="brf-sched-thumb">' +
          '<img src="' + esc(thumb) + '" alt="' + esc(parsed.name) + '" onerror="this.src=\'/img/architectural-design.jpg\'; this.onerror=null;" />' +
        '</div>' +
        '<div class="brf-sched-meta">' +
          (parsed.sku ? '<small>' + esc(parsed.sku) + '</small>' : '') +
          '<strong>' + esc(parsed.name + (parsed.note ? ' ' + parsed.note : '')) + '</strong>' +
          '<span>' + esc(rateLabel) + '</span>' +
        '</div>' +
        '<div class="brf-sched-controls">' +
          '<div class="brf-qty-stepper">' +
            '<button type="button" data-sched-dec="' + idx + '" aria-label="Decrease quantity">&minus;</button>' +
            '<span>' + parsed.qty + '</span>' +
            '<button type="button" data-sched-inc="' + idx + '" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button type="button" class="brf-sched-remove" data-remove-brief="' + idx + '">' + esc(tr('brf.sched.remove', 'Remove')) + '</button>' +
        '</div>' +
      '</div>'
    );
  }).join('');

  wrap.innerHTML = '<div class="brf-sched-list">' + rowsHtml + '</div>';

  // Press-and-hold quantity steppers (350ms hold -> 90ms repeat)
  wrap.querySelectorAll('[data-sched-inc], [data-sched-dec]').forEach((btn) => {
    const isInc = btn.hasAttribute('data-sched-inc');
    const idx = Number(btn.getAttribute(isInc ? 'data-sched-inc' : 'data-sched-dec'));
    const delta = isInc ? 1 : -1;
    let holdTimer = null;
    let repeatTimer = null;
    const stopTimers = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (repeatTimer) { clearInterval(repeatTimer); repeatTimer = null; }
    };
    press(btn, () => {
      holdTimer = setTimeout(() => {
        repeatTimer = setInterval(() => updateScheduleQty(idx, delta), 90);
      }, 350);
      return stopTimers;
    });
  });
}

function buildBriefText(ref, data) {
  const lines = [
    '====================================================',
    'FIRSTLINE INTERIORS — PROJECT BRIEF & BOQ INQUIRY',
    CONFIG.tagline,
    'Tel/WA: +254 725 366 284 / +254 711 647 056',
    'Email : ' + CONFIG.email,
    '====================================================',
    'Reference   : ' + ref,
    'Submitted   : ' + new Date().toLocaleString(),
    'Client      : ' + data.name + (data.org ? ' (' + data.org + ')' : ''),
    'Phone / WA  : ' + data.phone,
    'Email       : ' + data.email,
    'Location    : ' + data.location,
    'Engagement  : ' + data.scope,
    'Sector      : ' + data.sector,
    'Timeline    : ' + data.timeline,
    'Attachment  : ' + (data.fileName || 'None attached') + (state.uploadedFileUrl ? ' (' + state.uploadedFileUrl + ')' : ''),
    '----------------------------------------------------',
    'SHORTLISTED SPECIFICATIONS (' + state.briefItems.length + '):'
  ];
  if (state.briefItems.length === 0) {
    lines.push('  - Architectural Drawing / General Turnkey Consultation');
  } else {
    state.briefItems.forEach((item, i) => lines.push('  ' + String(i + 1).padStart(2, '0') + '. ' + item));
  }
  lines.push('----------------------------------------------------');
  lines.push('PROJECT SCOPE NOTES:');
  lines.push(data.notes || 'No additional notes provided.');
  lines.push('====================================================');
  return lines.join('\n');
}

function buildQuickWhatsAppMessage() {
  const lines = [
    '*FIRSTLINE INTERIORS — PROJECT SCHEDULE*',
    'Shortlisted Specifications (' + state.briefItems.length + '):'
  ];
  if (state.briefItems.length === 0) {
    lines.push('- General Architectural & Turnkey Consultation');
  } else {
    state.briefItems.forEach((item, i) => lines.push((i + 1) + '. ' + item));
  }
  return lines.join('\n');
}

export function initBriefPage() {
  try {
    const scopeParam = (new URLSearchParams(window.location.search).get('scope') || '').trim().toLowerCase();
    const mappedScope = SCOPE_PARAM_MAP[scopeParam];
    const scopeEl = document.getElementById('fScope');
    if (scopeEl && mappedScope) {
      scopeEl.value = mappedScope;
    }
  } catch {}

  renderScheduleTable();
  onBriefChange(() => renderScheduleTable());

  document.addEventListener('click', (e) => {
    const incBtn = e.target.closest('[data-sched-inc]');
    if (incBtn) {
      updateScheduleQty(Number(incBtn.getAttribute('data-sched-inc')), 1);
      return;
    }
    const decBtn = e.target.closest('[data-sched-dec]');
    if (decBtn) {
      updateScheduleQty(Number(decBtn.getAttribute('data-sched-dec')), -1);
      return;
    }
    const remBtn = e.target.closest('[data-remove-brief]');
    if (remBtn) {
      removeBriefIndex(Number(remBtn.getAttribute('data-remove-brief')));
    }
  });

  const deskWaBtn = document.getElementById('deskWaBtn');
  if (deskWaBtn) deskWaBtn.addEventListener('click', () => dispatchWhatsApp(buildQuickWhatsAppMessage()));

  const dropzone = document.getElementById('brfDropzone');
  const fileInput = document.getElementById('fileInput');
  const fileLabel = document.getElementById('fileLabel');
  const fileBadge = document.getElementById('fileBadge');
  const fileBadgeName = document.getElementById('fileBadgeName');
  const fileRemoveBtn = document.getElementById('fileRemoveBtn');

  function clearUploadedFile() {
    state.uploadedFileUrl = '';
    state.uploadedFileName = '';
    if (fileInput) fileInput.value = '';
    if (fileBadge) fileBadge.hidden = true;
    if (fileLabel) fileLabel.textContent = tr('brf.filePrompt', 'Drop architectural floorplan or BOQ here, or click to select');
  }

  if (fileRemoveBtn) {
    fileRemoveBtn.addEventListener('click', clearUploadedFile);
  }

  if (dropzone) {
    dropzone.addEventListener('dragenter', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
      if (!prefersReducedMotion()) {
        animate(dropzone, { backgroundColor: '#CED1BF', borderColor: '#2B3530' }, { duration: 0.2, ease: EASE_ARCH });
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
      if (!prefersReducedMotion()) {
        animate(dropzone, { backgroundColor: '#F5F3EE', borderColor: 'rgba(43, 53, 48, 0.22)' }, { duration: 0.2, ease: EASE_ARCH });
      }
    });
    dropzone.addEventListener('drop', () => {
      dropzone.classList.remove('is-dragover');
      if (!prefersReducedMotion()) {
        animate(dropzone, { backgroundColor: '#F5F3EE', borderColor: 'rgba(43, 53, 48, 0.22)' }, { duration: 0.2, ease: EASE_ARCH });
      }
    });
  }

  let progressBar = document.getElementById('brfUploadProgress');
  if (dropzone && !progressBar) {
    progressBar = document.createElement('span');
    progressBar.id = 'brfUploadProgress';
    progressBar.className = 'brf-upload-progress';
    dropzone.appendChild(progressBar);
  }

  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      state.uploadedFileUrl = '';
      state.uploadedFileName = '';
      if (!file) {
        clearUploadedFile();
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        clearUploadedFile();
        showToast('File must be 8 MB or smaller.');
        return;
      }
      const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
      if (!allowedTypes.has((file.type || '').toLowerCase())) {
        clearUploadedFile();
        showToast('Allowed file types: JPEG, PNG, WebP, or PDF.');
        return;
      }

      if (fileLabel) fileLabel.textContent = 'Uploading: ' + file.name + '...';
      if (progressBar && !prefersReducedMotion()) {
        animate(progressBar, { scaleX: [0, 0.78], opacity: 1 }, { duration: 0.55, ease: EASE_ARCH });
      }
      try {
        const data = await uploadBriefFile(file);
        if (progressBar && !prefersReducedMotion()) {
          animate(progressBar, { scaleX: 1, opacity: [1, 0] }, { duration: 0.35, ease: EASE_ARCH });
        }
        state.uploadedFileUrl = data.url;
        state.uploadedFileName = file.name;
        if (fileLabel) fileLabel.textContent = tr('brf.filePrompt', 'Drop architectural floorplan or BOQ here, or click to select');
        if (fileBadge && fileBadgeName) {
          fileBadgeName.textContent = file.name;
          fileBadge.hidden = false;
          if (!prefersReducedMotion()) animate(fileBadge, { y: [8, 0], opacity: [0, 1] }, { duration: 0.28, ease: EASE_ARCH });
        }
        showToast('Drawing / BOQ uploaded.');
      } catch (err) {
        if (progressBar) progressBar.style.opacity = '0';
        clearUploadedFile();
        showToast(err.message || 'Upload failed.');
      }
    });
  }

  const form = document.getElementById('boqForm');
  const formCard = document.getElementById('formCard');
  let latestBriefText = '';
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('formError');
      if (errBox) errBox.style.display = 'none';

      const name = document.getElementById('fName').value.trim();
      const org = document.getElementById('fOrg').value.trim();
      const phone = document.getElementById('fPhone').value.trim();
      const email = document.getElementById('fEmail').value.trim();
      const loc = document.getElementById('fLocation').value.trim();
      const scope = document.getElementById('fScope').value;
      const sector = document.getElementById('fSector').value;
      const timeline = document.getElementById('fTimeline').value;
      const notes = document.getElementById('fNotes').value.trim();
      const fileName = state.uploadedFileName || '';

      if (!name || !phone || !email || !loc) {
        if (errBox) {
          errBox.textContent = tr(
            'brf.validationError',
            'Please complete Full Name, Email Address, Phone / WhatsApp, and Project Location.'
          );
          errBox.style.display = 'block';
        }
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      const ref = 'FL-' + String(Math.floor(100000 + Math.random() * 900000));
      const summaryMeta = [org ? 'Firm: ' + org : '', 'Sector: ' + sector, 'Timeline: ' + timeline].filter(Boolean).join(' | ');
      latestBriefText = buildBriefText(ref, {
        name,
        org,
        phone,
        email,
        location: loc,
        scope,
        sector,
        timeline,
        fileName,
        notes
      });

      let inquiryRes = null;
      try {
        inquiryRes = await submitInquiry({
          ref,
          name,
          organization: org,
          phone,
          email,
          location: loc,
          scope,
          sector,
          timeline,
          selected_brief_items: state.briefItems.join(' | '),
          estimator_summary: summaryMeta,
          notes,
          attachment_name: fileName,
          attachment_url: state.uploadedFileUrl || ''
        });
      } catch (err) {
        if (submitBtn) submitBtn.disabled = false;
        showToast('Failed to send brief: ' + (err.message || 'Network error'));
        if (errBox) {
          errBox.textContent = err.message || 'Could not submit inquiry. Please try again.';
          errBox.style.display = 'block';
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = false;
      if (formCard) formCard.style.display = 'none';
      const rc = document.getElementById('receiptCard');
      const rPre = document.getElementById('receiptPre');
      const rRef = document.getElementById('receiptRef');
      if (rc) rc.style.display = 'block';
      if (rPre) rPre.textContent = latestBriefText;
      if (rRef) rRef.textContent = ref;
      if (inquiryRes && inquiryRes.emailSent) {
        showToast('Project Brief emailed & saved (' + ref + ')');
      } else {
        showToast('Brief saved (' + ref + '), but email failed: ' + ((inquiryRes && inquiryRes.emailError) || 'Delivery error'));
      }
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
    if (formCard) formCard.style.display = 'block';
    if (form) form.reset();
    clearUploadedFile();
  });

  if (state.briefItems.length > 0 && !state.apiLoaded) {
    fetchCatalog().then((loaded) => {
      if (loaded) renderScheduleTable();
    });
  }
}
