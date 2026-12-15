import { applyLanguage, initI18n } from './core/i18n.js';
import { clearBriefItems, loadSavedBrief, removeBriefIndex, syncBriefUI, toggleBriefItem } from './core/brief-store.js';
import { EASE_ARCH, animate, prefersReducedMotion, scroll, stagger } from './core/motion.js';
import {
  CONFIG,
  closeAllOverlays,
  closeModal,
  dispatchWhatsApp,
  highlightActiveNavLink,
  initElementisMotion,
  mountBrandLogos,
  openModal,
  showToast,
  state
} from './core/shared.js';

function initNavMotion(navbar) {
  const reduced = prefersReducedMotion();

  if (navbar) {
    let lastScrollY = window.scrollY || 0;
    let navHidden = false;
    navbar.classList.toggle('scrolled', lastScrollY > 24);

    window.addEventListener('scroll', () => {
      const y = window.scrollY || 0;
      navbar.classList.toggle('scrolled', y > 24);
      if (reduced) {
        lastScrollY = y;
        return;
      }
      const delta = y - lastScrollY;
      lastScrollY = y;

      const drawerOpen = document.getElementById('mobileDrawer')?.classList.contains('open');
      const langMenuEl = document.getElementById('langMenu');
      const langOpen = Boolean(langMenuEl && !langMenuEl.hidden);

      if (y <= 180 || drawerOpen || langOpen) {
        if (navHidden) {
          navHidden = false;
          animate(navbar, { y: '0%' }, { duration: 0.32, ease: EASE_ARCH });
        }
        return;
      }

      if (delta > 6 && !navHidden) {
        navHidden = true;
        animate(navbar, { y: '-100%' }, { duration: 0.32, ease: EASE_ARCH });
      } else if (delta < -4 && navHidden) {
        navHidden = false;
        animate(navbar, { y: '0%' }, { duration: 0.32, ease: EASE_ARCH });
      }
    }, { passive: true });
  }

  // Sliding hairline nav underline (#navActiveRule)
  const navLinksWrap = document.querySelector('.nav-links');
  if (navLinksWrap && !reduced) {
    let rule = document.getElementById('navActiveRule');
    if (!rule) {
      rule = document.createElement('span');
      rule.id = 'navActiveRule';
      rule.className = 'nav-active-rule';
      rule.setAttribute('aria-hidden', 'true');
      navLinksWrap.appendChild(rule);
    }

    const links = Array.from(navLinksWrap.querySelectorAll('a'));
    const getActiveLink = () =>
      navLinksWrap.querySelector('a[aria-current="page"], a.is-active') || null;

    const moveRuleTo = (linkEl, immediate = false) => {
      if (!linkEl) {
        animate(rule, { opacity: 0 }, { duration: immediate ? 0 : 0.2 });
        return;
      }
      const wrapRect = navLinksWrap.getBoundingClientRect();
      const linkRect = linkEl.getBoundingClientRect();
      const x = linkRect.left - wrapRect.left;
      const w = linkRect.width;
      animate(
        rule,
        { x, width: w, opacity: 1 },
        { duration: immediate ? 0 : 0.25, ease: EASE_ARCH }
      );
    };

    links.forEach((a) => {
      a.addEventListener('mouseenter', () => moveRuleTo(a));
      a.addEventListener('focus', () => moveRuleTo(a));
    });
    navLinksWrap.addEventListener('mouseleave', () => moveRuleTo(getActiveLink()));
    window.addEventListener('resize', () => moveRuleTo(getActiveLink(), true), { passive: true });
    requestAnimationFrame(() => moveRuleTo(getActiveLink(), true));
  }
}

function openMobileDrawerWithMotion() {
  openModal('mobileDrawer');
  if (prefersReducedMotion()) return;
  const panel = document.querySelector('#mobileDrawer .drawer-panel');
  const items = Array.from(document.querySelectorAll('#mobileDrawer .mobile-editorial-link'));
  if (panel) {
    animate(panel, { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, { duration: 0.42, ease: EASE_ARCH });
  }
  if (items.length > 0) {
    animate(items, { y: [16, 0], opacity: [0, 1] }, { delay: stagger(0.05, { startDelay: 0.12 }), duration: 0.38, ease: EASE_ARCH });
  }
}

function bindGlobalEvents() {
  const navbar = document.getElementById('navbar');
  initNavMotion(navbar);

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

    const mobAboutToggle = target.closest('.mobile-about-toggle');
    if (mobAboutToggle) {
      const sub = mobAboutToggle.parentElement && mobAboutToggle.parentElement.querySelector('.mobile-about-sub');
      if (sub) {
        const willOpen = sub.hidden;
        sub.hidden = !willOpen;
        mobAboutToggle.setAttribute('aria-expanded', String(willOpen));
      }
      return;
    }

    const navDropTrigger = target.closest('.nav-dropdown-trigger');
    if (navDropTrigger) {
      const dd = navDropTrigger.closest('.nav-dropdown');
      if (dd) {
        const willOpen = !dd.classList.contains('is-open');
        document.querySelectorAll('.nav-dropdown.is-open').forEach((el) => {
          el.classList.remove('is-open');
          el.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
        });
        dd.classList.toggle('is-open', willOpen);
        navDropTrigger.setAttribute('aria-expanded', String(willOpen));
      }
      return;
    }

    if (!target.closest('.nav-dropdown')) {
      document.querySelectorAll('.nav-dropdown.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      });
    }

    if (target.classList.contains('modal-backdrop') || target.classList.contains('drawer-backdrop')) {
      closeAllOverlays();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      document.querySelectorAll('.nav-dropdown.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      });
    }
  });

  const bindClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  bindClick('openBriefBtn', () => openModal('briefDrawer'));
  bindClick('navScheduleBtn', () => openModal('briefDrawer'));
  bindClick('closeBriefBtn', () => closeModal('briefDrawer'));
  bindClick('openMobileBtn', openMobileDrawerWithMotion);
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

function initFooterReveal() {
  const curtain = document.querySelector('.site-curtain');
  const footer = document.querySelector('.site-footer');
  const footerInner = document.querySelector('.site-footer-inner');
  if (!curtain || !footer || !footerInner) return;

  const reduced = prefersReducedMotion();
  let scrollBound = false;

  const updateStickyMode = () => {
    const tooTall = footer.offsetHeight > window.innerHeight * 0.88;
    footer.classList.toggle('is-static', tooTall);
    if (tooTall || reduced) {
      footerInner.style.transform = '';
      footerInner.style.opacity = '';
      return;
    }
    if (!scrollBound) {
      scrollBound = true;
      scroll(
        animate(footerInner, { y: ['-18%', '0%'], opacity: [0.65, 1] }, { ease: 'linear' }),
        { target: curtain, offset: ['end end', 'end start'] }
      );
    }
  };

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(updateStickyMode);
    ro.observe(footer);
  }
  window.addEventListener('resize', updateStickyMode, { passive: true });
  updateStickyMode();
}

function ensureFloatingEmailDesk() {
  let dock = document.querySelector('.floating-dock');
  if (!dock && document.body) {
    dock = document.createElement('div');
    dock.className = 'floating-dock';
    dock.setAttribute('aria-label', 'Quick contact actions');
    document.body.appendChild(dock);
  }

  let waLink = document.querySelector('.floating-whatsapp');
  if (!waLink && dock) {
    waLink = document.createElement('a');
    waLink.href = 'https://wa.me/' + CONFIG.primaryWhatsApp;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.className = 'floating-whatsapp';
    waLink.setAttribute('aria-label', 'Chat with Firstline Interiors on WhatsApp');
    waLink.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">' +
        '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.14-.97-.31-1.67-.61-2.94-1.27-4.86-4.24-5.01-4.44-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37.2 0 .4.01.57.01.18 0 .43-.07.67.51.24.59.82 2.04.89 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.38 1.47.3.15.47.12.65-.07.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.75-.16 1.43z"/>' +
      '</svg>' +
      '<span>WhatsApp</span>';
    dock.appendChild(waLink);
  }

  const mailtoUrl =
    'mailto:' + CONFIG.email +
    '?subject=' + encodeURIComponent('Turnkey Design, Supply & Fix Consultation') +
    '&body=' + encodeURIComponent('Hello Firstline Interiors,\n\nI would like to discuss a turnkey interior architecture or direct-factory procurement project.');
  let link = document.querySelector('.floating-email');
  if (!link) {
    link = document.createElement('a');
    link.href = mailtoUrl;
    link.className = 'floating-email';
    link.setAttribute('aria-label', 'Email Firstline Interiors Advisory Desk');
    link.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">' +
        '<path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>' +
      '</svg>' +
      '<span>Email Desk</span>';
    (dock || document.body).appendChild(link);
  } else if (dock && link.parentElement !== dock) {
    dock.appendChild(link);
  }
  if (!link.dataset.emailBound) {
    link.dataset.emailBound = '1';
    link.addEventListener('click', () => {
      const copyFallback = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = CONFIG.email;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch {}
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(CONFIG.email).catch(copyFallback);
      } else {
        copyFallback();
      }
      showToast('Opening email app for ' + CONFIG.email + ' (copied)');
    });
  }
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
  } else if (page === 'showroom') {
    const mod = await import('./pages/showroom.js');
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
  } else if (page === 'faq') {
    const mod = await import('./pages/faq.js');
    mod.initFaqPage();
  } else if (page.startsWith('about')) {
    const mod = await import('./pages/about.js');
    mod.initAboutPage();
  }

  initElementisMotion();
  initFooterReveal();
  ensureFloatingEmailDesk();
  applyLanguage(state.currentLang, false);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
