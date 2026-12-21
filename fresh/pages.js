// Sub pages: header shadow, FAQ topic highlight, one-open-at-a-time accordion.
(function () {
  'use strict';
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pill = document.getElementById('pill');
  if (pill) { const f = () => pill.classList.toggle('sc', scrollY > 40); addEventListener('scroll', f, { passive: true }); f(); }
  $$('details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('details').forEach(o => { if (o !== d) o.open = false; }); }));
  const links = $$('.fs'), secs = $$('.fsec');
  if (links.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id)); } }), { rootMargin: '-30% 0px -60% 0px' });
    secs.forEach(s => io.observe(s));
  }
})();

// timeline fill + staged reveal on how-it-works
(function () {
  const tl = document.getElementById('tl');
  const $$ = s => Array.from(document.querySelectorAll(s));
  if (tl) {
    const upd = () => { const r = tl.getBoundingClientRect(); tl.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / r.height)).toFixed(3)); };
    addEventListener('scroll', upd, { passive: true }); upd();
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2 });
    $$('.st1').forEach(e => io.observe(e));
  } else $$('.st1').forEach(e => e.classList.add('in'));
})();
