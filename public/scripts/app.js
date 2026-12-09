import { applyLanguage, initI18n } from './core/i18n.js';
import { clearBriefItems, loadSavedBrief, removeBriefIndex, syncBriefUI, toggleBriefItem } from './core/brief-store.js';
import {
  CONFIG,
  closeAllOverlays,
  closeModal,
  dispatchWhatsApp,
  highlightActiveNavLink,
  initElementisMotion,
  mountBrandLogos,
  openModal,
  state
} from './core/shared.js';

function bindGlobalEvents() {
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 36);
    }, { passive: true });
  }

  document.addEventListener('click', (e) => {
    const target = e.target;

    const toggleBriefBtn = target.closest('[data-toggle-brief]');
    if (toggleBriefBtn) {
      toggleBriefItem(toggleBriefBtn.getAttribute('data-toggle-brief'));
      return;
    }

    const removeBriefBtn = target.closest('[data-remove-brief]');
    if (removeBriefBtn) {
      removeBriefIndex(Number(removeBriefBtn.getAttribute('data-remove-brief')));
      return;
    }

    if (target.closest('.mobile-nav-link')) {
      closeModal('mobileDrawer');
      return;
    }

    if (target.classList.contains('modal-backdrop') || target.classList.contains('drawer-backdrop')) {
      closeAllOverlays();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllOverlays();
  });

  const bindClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  bindClick('openBriefBtn', () => openModal('briefDrawer'));
  bindClick('navScheduleBtn', () => openModal('briefDrawer'));
  bindClick('closeBriefBtn', () => closeModal('briefDrawer'));
  bindClick('openMobileBtn', () => openModal('mobileDrawer'));
  bindClick('closeMobileBtn', () => closeModal('mobileDrawer'));
  bindClick('closeSpecModalBtn', () => closeModal('specModal'));
  bindClick('closeArtModalBtn', () => closeModal('artModal'));
  bindClick('closeLightboxBtn', () => closeModal('lightboxModal'));

  bindClick('drawerProceedBtn', () => {
    closeModal('briefDrawer');
    window.location.href = '/brief';
  });

  bindClick('drawerClearBtn', clearBriefItems);

  bindClick('drawerWaBtn', () => {
    const lines = [
      '*FIRSTLINE INTERIORS — PROJECT BRIEF*',
      'Items Selected (' + state.briefItems.length + '):'
    ];
    if (state.briefItems.length === 0) {
      lines.push('- General Turnkey Design, Supply & Fix Consultation');
    } else {
      state.briefItems.forEach((item, i) => lines.push((i + 1) + '. ' + item));
    }
    dispatchWhatsApp(lines.join('\n'));
  });
}

async function init() {
  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  const emailEl = document.getElementById('displayEmail');
  if (emailEl) emailEl.textContent = CONFIG.email;

  highlightActiveNavLink();
  loadSavedBrief();
  initI18n();
  mountBrandLogos();
  syncBriefUI();
  bindGlobalEvents();

  const page = document.body.dataset.page || '';
  if (page === 'home') {
    const mod = await import('./pages/home.js');
    await mod.initHomePage();
  } else if (page === 'studio') {
    const mod = await import('./pages/studio.js');
    mod.initStudioPage();
  } else if (page === 'services') {
    const mod = await import('./pages/services.js');
    mod.initServicesPage();
  } else if (page === 'collections') {
    const mod = await import('./pages/collections.js');
    await mod.initCollectionsPage();
  } else if (page === 'brief') {
    const mod = await import('./pages/brief.js');
    mod.initBriefPage();
  }

  initElementisMotion();
  applyLanguage(state.currentLang, false);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
