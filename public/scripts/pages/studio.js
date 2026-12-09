import { EASE_ARCH, animate, inView, initScrollWordReveal, prefersReducedMotion, scroll, stagger } from '../core/motion.js';
import { initElementisMotion } from '../core/shared.js';

export function initStudioPage() {
  initElementisMotion();
  if (prefersReducedMotion()) return;

  // Hero 16:9 Architectural Frame: subtle scroll scale settle
  const heroMedia = document.querySelector('.studio-hero-media');
  const heroImg = heroMedia && heroMedia.querySelector('img');
  if (heroMedia && heroImg) {
    scroll(
      animate(heroImg, { scale: [1.06, 1] }, { ease: 'linear' }),
      { target: heroMedia, offset: ['start start', 'end start'] }
    );
  }

  // 4-Stage QA/QC Governance: hairline rule draw + single-fire card reveal
  const qaGrid = document.querySelector('.studio-qaqc-grid');
  const qaCards = qaGrid ? Array.from(qaGrid.querySelectorAll('.studio-qa-card')) : [];
  if (qaGrid && qaCards.length > 0) {
    const rules = [];
    qaCards.forEach((card) => {
      card.style.position = 'relative';
      const rule = document.createElement('span');
      rule.style.cssText = 'position:absolute;top:0;left:0;right:0;height:1px;background:var(--forest);transform:scaleX(0);transform-origin:left;pointer-events:none;';
      if (document.documentElement.dir === 'rtl') rule.style.transformOrigin = 'right';
      card.prepend(rule);
      rules.push(rule);
    });

    inView(qaGrid, () => {
      animate(rules, { scaleX: [0, 1] }, { delay: stagger(0.08), duration: 0.55, ease: EASE_ARCH });
      const anim = animate(
        qaCards,
        { opacity: 1, y: 0 },
        { delay: stagger(0.08), duration: 0.65, ease: EASE_ARCH }
      );
      if (anim && anim.finished) {
        anim.finished.then(() => {
          qaCards.forEach((card) => { card.style.willChange = 'auto'; });
        });
      }
    }, { amount: 0.12 });
  }

  // Sector Benchmarks (#sectors): single-fire staggered reveal (pre-paint hidden via data-motion-reveal)
  const sectorMatrix = document.querySelector('#sectors .studio-sector-matrix');
  const sectorRows = sectorMatrix ? Array.from(sectorMatrix.querySelectorAll('.studio-sector-row')) : [];
  if (sectorMatrix && sectorRows.length > 0) {
    inView(sectorMatrix, () => {
      const anim = animate(
        sectorRows,
        { opacity: 1, y: 0 },
        { delay: stagger(0.08), duration: 0.65, ease: EASE_ARCH }
      );
      if (anim && anim.finished) {
        anim.finished.then(() => {
          sectorRows.forEach((row) => { row.style.willChange = 'auto'; });
        });
      }
    }, { amount: 0.12 });
  }

  // Trade & Specification Collaboration: Motion scroll word reveal
  const wordTargets = Array.from(document.querySelectorAll('.studio-trade [data-word-reveal]'));
  const applyWordReveal = () => {
    wordTargets.forEach((el) => {
      delete el.dataset.rawWordText;
      initScrollWordReveal(el);
    });
  };
  applyWordReveal();
  document.addEventListener('fl:langchange', applyWordReveal);
}
