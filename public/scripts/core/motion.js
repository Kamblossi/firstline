import { animate, hover, inView, press, scroll, spring, stagger } from '../vendor/motion.js';

export { animate, hover, inView, press, scroll, spring, stagger };

export const EASE_ARCH = [0.16, 1, 0.3, 1];

export const prefersReducedMotion = () =>
  Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/**
 * Splits a display heading's rendered visual lines into `.line-mask > .line-inner`
 * wrappers while preserving inline markup such as `<em class="accent-italic">`.
 * In RTL mode, wraps as a single mask to preserve Arabic ligature shaping.
 */
export function splitLinesForMask(element) {
  if (!element) return [];
  if (prefersReducedMotion()) return [];

  if (!element.dataset.rawHtml) {
    element.dataset.rawHtml = element.innerHTML;
  } else {
    element.innerHTML = element.dataset.rawHtml;
  }

  const isRtl =
    (typeof document !== 'undefined' && document.documentElement.getAttribute('dir') === 'rtl') ||
    getComputedStyle(element).direction === 'rtl';

  if (isRtl) {
    const mask = document.createElement('span');
    mask.className = 'line-mask';
    const inner = document.createElement('span');
    inner.className = 'line-inner';
    inner.innerHTML = element.dataset.rawHtml;
    mask.appendChild(inner);
    element.innerHTML = '';
    element.appendChild(mask);
    return [inner];
  }

  // Tokenize text nodes while preserving inline wrapper tags (e.g. <em>, <strong>, <span>)
  const tokens = [];
  function collect(node, wrapperTag, wrapperClass) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = (node.textContent || '').split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        const span = document.createElement(wrapperTag || 'span');
        if (wrapperClass) span.className = wrapperClass;
        span.textContent = part;
        tokens.push({ el: span, isSpace: /^\s+$/.test(part), wrapperTag, wrapperClass, text: part });
      });
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = node.tagName.toLowerCase();
      const cls = node.getAttribute('class') || '';
      Array.from(node.childNodes).forEach((child) => collect(child, tag, cls));
    }
  }

  Array.from(element.childNodes).forEach((child) => collect(child, null, null));
  if (tokens.length === 0) return [];

  element.innerHTML = '';
  tokens.forEach((tok) => element.appendChild(tok.el));

  const lines = [];
  let currentLine = [];
  let currentTop = null;

  tokens.forEach((tok) => {
    if (tok.isSpace) {
      if (currentLine.length > 0) currentLine.push(tok);
      return;
    }
    const top = Math.round(tok.el.getBoundingClientRect().top);
    if (currentTop === null || Math.abs(top - currentTop) <= 4) {
      currentTop = currentTop === null ? top : currentTop;
      currentLine.push(tok);
    } else {
      lines.push(currentLine);
      currentLine = [tok];
      currentTop = top;
    }
  });
  if (currentLine.length > 0) lines.push(currentLine);

  const inners = [];
  element.innerHTML = '';

  lines.forEach((lineTokens, lineIdx) => {
    // Trim trailing whitespace token at line break
    while (lineTokens.length && lineTokens[lineTokens.length - 1].isSpace) {
      lineTokens.pop();
    }
    const mask = document.createElement('span');
    mask.className = 'line-mask';
    const inner = document.createElement('span');
    inner.className = 'line-inner';

    let activeWrapper = null;
    let activeKey = '';
    lineTokens.forEach((tok) => {
      const key = (tok.wrapperTag || '') + '|' + (tok.wrapperClass || '');
      if (tok.wrapperTag) {
        if (!activeWrapper || activeKey !== key) {
          activeWrapper = document.createElement(tok.wrapperTag);
          if (tok.wrapperClass) activeWrapper.className = tok.wrapperClass;
          inner.appendChild(activeWrapper);
          activeKey = key;
        }
        activeWrapper.appendChild(document.createTextNode(tok.text));
      } else {
        activeWrapper = null;
        activeKey = '';
        inner.appendChild(document.createTextNode(tok.text));
      }
    });

    mask.appendChild(inner);
    element.appendChild(mask);
    if (lineIdx < lines.length - 1) {
      element.appendChild(document.createTextNode(' '));
    }
    inners.push(inner);
  });

  return inners;
}
