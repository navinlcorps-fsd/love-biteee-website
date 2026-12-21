(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var skip = '#film,#sx,#story,.pl,header,footer,.ph';
  function ok(e) { return !e.closest(skip); }
  var bar = document.createElement('div'); bar.id = 'mo-bar'; document.body.appendChild(bar);
  /* headings reveal */
  var hs = [].slice.call(document.querySelectorAll('main h1, main h2, main h3')).filter(function (e) { return ok(e) && !e.hasAttribute('data-r2'); });
  hs.forEach(function (e) { e.setAttribute('data-h', ''); });
  var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .2 });
  hs.forEach(function (e) { io.observe(e); });
  setTimeout(function () { hs.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('in'); }); }, 400);
  /* parallax on images clipped by an overflow:hidden parent */
  var pars = [].slice.call(document.querySelectorAll('main img')).filter(function (i) {
    if (!ok(i) || i.closest('.logo')) return false; var p = i.parentElement; return p && getComputedStyle(p).overflow === 'hidden' && !i.style.transform;
  });
  pars.forEach(function (i) { i.setAttribute('data-par', ''); i.style.scale = '1.08'; });
  /* tilt cards, magnetic buttons (mouse devices only) */
  if (fine) {
    [].slice.call(document.querySelectorAll('main .plan, main .pcards > *, main .cards > *, main .others > *')).filter(ok).forEach(function (c) {
      c.setAttribute('data-tilt', '');
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = 'perspective(800px) rotateX(' + (-y * 5) + 'deg) rotateY(' + (x * 6) + 'deg) translateY(-3px)'; });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    [].slice.call(document.querySelectorAll('main a.btn')).filter(ok).forEach(function (b) {
      b.setAttribute('data-mag', '');
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .15) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25) + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }
  /* section glow follows scroll */
  var secs = [].slice.call(document.querySelectorAll('main section')).filter(ok); secs.forEach(function (s) { s.classList.add('mo-tint'); });
  var raf = 0;
  function tick() {
    raf = 0; var h = innerHeight, max = document.documentElement.scrollHeight - h;
    bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    pars.forEach(function (i) { var r = i.parentElement.getBoundingClientRect(); if (r.bottom < -50 || r.top > h + 50) return; var c = (r.top + r.height / 2 - h / 2) / h; i.style.transform = 'translate3d(0,' + (c * -28).toFixed(1) + 'px,0)'; });
    secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return; s.style.setProperty('--my', ((1 - (r.top + r.height / 2) / h) * 100).toFixed(0) + '%'); });
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
})();
