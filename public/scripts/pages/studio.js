import { EASE_ARCH, animate, inView, prefersReducedMotion, scroll, stagger } from '../core/motion.js';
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

  // 4-Stage QA/QC Governance: hairline rule draw + header rise
  const qaGrid = document.querySelector('.studio-qaqc-grid');
  const qaCards = qaGrid ? Array.from(qaGrid.querySelectorAll('.studio-qa-card')) : [];
  if (qaGrid && qaCards.length > 0) {
    const rules = [];
    const heads = [];
    qaCards.forEach((card) => {
      card.style.position = 'relative';
      const rule = document.createElement('span');
      rule.style.cssText = 'position:absolute;top:0;left:0;right:0;height:1px;background:var(--forest);transform:scaleX(0);transform-origin:left;pointer-events:none;';
      if (document.documentElement.dir === 'rtl') rule.style.transformOrigin = 'right';
      card.prepend(rule);
      rules.push(rule);

      const numAndTitle = Array.from(card.querySelectorAll('small, h3'));
      numAndTitle.forEach((el) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(14px)';
        heads.push(el);
      });
    });

    inView(qaGrid, () => {
      animate(rules, { scaleX: [0, 1] }, { delay: stagger(0.09), duration: 0.55, ease: EASE_ARCH });
      animate(heads, { y: [14, 0], opacity: [0, 1] }, { delay: stagger(0.05, { startDelay: 0.08 }), duration: 0.45, ease: EASE_ARCH });
    }, { margin: '-12% 0px' });
  }

  // Sector Benchmarks (#sectors): staggered reveal
  const sectorMatrix = document.querySelector('#sectors .studio-sector-matrix');
  const sectorRows = sectorMatrix ? Array.from(sectorMatrix.querySelectorAll('.studio-sector-row')) : [];
  if (sectorMatrix && sectorRows.length > 0) {
    sectorRows.forEach((row) => {
      row.style.opacity = '0';
      row.style.transform = 'translateY(18px)';
    });
    inView(sectorMatrix, () => {
      animate(sectorRows, { y: [18, 0], opacity: [0, 1] }, { delay: stagger(0.07), duration: 0.5, ease: EASE_ARCH });
    }, { margin: '-12% 0px' });
  }
}
