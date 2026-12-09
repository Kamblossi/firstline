import { EASE_ARCH, animate, prefersReducedMotion } from './motion.js';
import { esc, showToast, state } from './shared.js';

const STORAGE_KEY = 'fl_selected_brief_items';

export function loadSavedBrief() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    state.briefItems = Array.isArray(parsed) ? parsed : [];
  } catch {
    state.briefItems = [];
  }
}

function saveBrief() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.briefItems));
  } catch {}
}

export function isInBrief(label) {
  return state.briefItems.includes(label);
}

export function addBriefItem(label) {
  if (!state.briefItems.includes(label)) {
    state.briefItems.push(label);
    saveBrief();
    showToast('Added to Project Brief: ' + label);
  } else {
    showToast('Already in Project Brief: ' + label);
  }
  syncBriefUI();
}

export function toggleBriefItem(label) {
  if (isInBrief(label)) {
    state.briefItems = state.briefItems.filter((x) => x !== label);
    showToast('Removed from Project Brief: ' + label);
  } else {
    state.briefItems.push(label);
    showToast('Added to Project Brief: ' + label);
  }
  saveBrief();
  syncBriefUI();
}

export function removeBriefIndex(idx) {
  state.briefItems.splice(idx, 1);
  saveBrief();
  syncBriefUI();
}

export function clearBriefItems() {
  state.briefItems = [];
  saveBrief();
  syncBriefUI();
  showToast('Project Brief cleared.');
}

const listeners = new Set();
export function onBriefChange(fn) {
  listeners.add(fn);
}

let lastSyncedCount = null;
export function syncBriefUI() {
  const count = state.briefItems.length;
  const navCount = document.getElementById('navBriefCount');
  const navScheduleBtn = document.getElementById('navScheduleBtn');
  const formCount = document.getElementById('formBriefCount');
  if (navCount) {
    if (!navCount.parentElement || !navCount.parentElement.classList.contains('nav-count-mask')) {
      const mask = document.createElement('span');
      mask.className = 'nav-count-mask';
      navCount.parentNode.insertBefore(mask, navCount);
      mask.appendChild(navCount);
    }
    navCount.textContent = count;
    if (lastSyncedCount !== null && lastSyncedCount !== count && !prefersReducedMotion()) {
      animate(navCount, { y: [12, 0], opacity: [0, 1] }, { duration: 0.28, ease: EASE_ARCH });
    }
  }
  lastSyncedCount = count;
  if (navScheduleBtn) navScheduleBtn.hidden = count === 0;
  if (formCount) formCount.textContent = count + (count === 1 ? ' item' : ' items');

  const formChips = document.getElementById('formBriefChips');
  if (formChips) {
    if (count === 0) {
      formChips.innerHTML = '<span style="font-size:0.78rem; color:var(--slate);">No items added yet. Select items from the Collections or Healthcare Division to pre-fill your BOQ.</span>';
    } else {
      formChips.innerHTML = state.briefItems.map((item, idx) => (
        '<span class="brief-chip">' +
          '<span>' + esc(item) + '</span>' +
          '<button type="button" data-remove-brief="' + idx + '" aria-label="Remove item">&times;</button>' +
        '</span>'
      )).join('');
    }
  }

  const drawerList = document.getElementById('drawerList');
  if (drawerList) {
    if (count === 0) {
      drawerList.innerHTML = '<div style="padding:26px 14px; text-align:center; color:var(--slate); font-size:0.86rem;">Your Project Brief is currently empty. Add materials, hospital systems, or curated looks to build a unified BOQ inquiry.</div>';
    } else {
      drawerList.innerHTML = state.briefItems.map((item, idx) => (
        '<div class="drawer-item">' +
          '<div><strong>' + String(idx + 1).padStart(2, '0') + '.</strong> ' + esc(item) + '</div>' +
          '<button type="button" data-remove-brief="' + idx + '" style="color:var(--terracotta); font-weight:700; font-size:1.1rem;" aria-label="Remove">&times;</button>' +
        '</div>'
      )).join('');
    }
  }

  const hidden = document.getElementById('selectedBriefHidden');
  if (hidden) hidden.value = state.briefItems.join(' | ');

  listeners.forEach((fn) => {
    try { fn(state.briefItems); } catch {}
  });
}
