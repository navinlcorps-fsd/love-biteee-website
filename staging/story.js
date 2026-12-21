/* Scroll story driver: picks the scene from scroll position, plays only the visible clip. */
(function () {
  'use strict';
  var sx = document.getElementById('sx'); if (!sx) return;
  var scenes = [].slice.call(sx.querySelectorAll('.sx-scene')), dots = [].slice.call(sx.querySelectorAll('.sx-dots i'));
  var clock = sx.querySelector('[data-clock]'), counters = [].slice.call(sx.querySelectorAll('[data-count]'));
  var times = [['7:30', 'Breakfast'], ['1:00', 'Lunch'], ['4:30', 'Snack'], ['7:30', 'Dinner']];
  var cur = -1, ticking = false, counted = false, paused = false, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  scenes.forEach(function (s) { var v = s.querySelector('video'); if (v) { v.muted = true; v.loop = true; v.setAttribute('playsinline', ''); v.addEventListener('error', function () { v.remove(); }); } });
  function count() {
    if (counted) return; counted = true;
    counters.forEach(function (c) { var to = +c.dataset.count, t0 = performance.now(); (function s(t) { var p = Math.min(1, (t - t0) / 1300); c.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(s); })(t0); });
  }
  function set(i) {
    if (i === cur) return; cur = i;
    scenes.forEach(function (s, j) {
      s.classList.toggle('on', j === i);
      var v = s.querySelector('video'); if (!v) return;
      if (Math.abs(j - i) <= 1 && v.preload !== 'auto') { v.preload = 'auto'; }
      if (j === i && !paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause();
    });
    dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
    if (i === 1) count();
  }
  function update() {
    ticking = false;
    var r = sx.getBoundingClientRect(), tot = sx.offsetHeight - innerHeight;
    var p = Math.max(0, Math.min(.9999, -r.top / tot)), n = scenes.length, i = Math.floor(p * n), lp = p * n - i;
    sx.style.setProperty('--sp', p.toFixed(4)); scenes[i].style.setProperty('--lp', lp.toFixed(3));
    if (r.top < -20) sx.classList.add('moved');
    set(i);
    if (i === 3 && clock) { var k = Math.min(3, Math.floor(lp * 4)); clock.firstChild.nodeValue = times[k][0]; clock.querySelector('small').textContent = times[k][1]; }
  }

  /* user control: jump to a scene, step back/forward, pause the motion */
  function go(i) {
    i = Math.max(0, Math.min(scenes.length - 1, i));
    var tot = sx.offsetHeight - innerHeight, top = sx.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + tot * (i + .5) / scenes.length, behavior: rm ? 'auto' : 'smooth' });
  }
  dots.forEach(function (d, j) {
    d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Go to scene ' + (j + 1));
    d.addEventListener('click', function () { go(j); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(j); } });
  });
  var bar = document.createElement('div'); bar.className = 'sx-ctl';
  bar.innerHTML = '<button type="button" data-a="prev" aria-label="Previous scene">&#8249;</button><button type="button" data-a="pause" aria-label="Pause video" aria-pressed="false"><i></i></button><button type="button" data-a="next" aria-label="Next scene">&#8250;</button>';
  sx.querySelector('.sx-stage').appendChild(bar);
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a;
    if (a === 'prev') go(cur - 1); else if (a === 'next') go(cur + 1);
    else { paused = !paused; b.setAttribute('aria-pressed', paused); b.setAttribute('aria-label', paused ? 'Play video' : 'Pause video'); bar.classList.toggle('is-paused', paused);
      scenes.forEach(function (s, j) { var v = s.querySelector('video'); if (!v) return; if (paused || j !== cur) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }); }
  });
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update); update();
})();
