// Browser script, ported from the old public/fx.js. Behaviour unchanged.
import { qa } from './lib/dom';
// Shared effects: pointer spotlight, count-up numbers, staged reveal. All respect reduced motion.
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // spotlight follows the pointer inside [data-spot]
  if (!reduce) qa('[data-spot]').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
  // count-up
  const count = (el: HTMLElement) => {
    const to = +(el.dataset.count as string); if (reduce) { el.textContent = String(to); return; }
    const t0 = performance.now();
    (function step(t: number) { const k = Math.min(1, (t - t0) / 1100); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); })(t0);
  };
  if (!('IntersectionObserver' in window) || reduce) { qa('.rv-band,.plan,.mini-art,.dr').forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in');
    if (e.target.matches('.plan')) qa('[data-count]', e.target).forEach(count);
  }), { threshold: 0.15 });
  qa('.rv-band,.plan,.mini-art,.dr').forEach(e => io.observe(e));
})();
