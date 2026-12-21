(function () {
  var s = document.getElementById('film'); if (!s) return;
  var vs = [].slice.call(s.querySelectorAll('video')), sc = [].slice.call(s.querySelectorAll('.fl-scene')), bar = s.querySelector('.fl-bar i'), hint = s.querySelector('.fl-hint'), stage = s.querySelector('.fl-stage');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { s.classList.add('noanim'); return; }
  var small = innerWidth < 820, N = vs.length, durs = [], shown = 0, raf = 0, cur = -1, mx = 0, my = 0, tx = 0, ty = 0;
  vs.forEach(function (v, i) {
    var url = small ? v.dataset.m : v.dataset.d;
    fetch(url).then(function (r) { return r.blob(); }).then(function (b) { v.src = URL.createObjectURL(b); v.load(); }).catch(function () { v.src = url; v.load(); });
    v.addEventListener('loadedmetadata', function () { durs[i] = v.duration || 8; kick(); }); v.addEventListener('seeked', kick);
  });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; kick(); });
  function prog() { var r = s.getBoundingClientRect(), tot = s.offsetHeight - innerHeight; return Math.max(0, Math.min(1, -r.top / tot)); }
  function draw() {
    raf = 0; var p = prog(); shown += (p - shown) * .2; if (Math.abs(p - shown) < .0003) shown = p;
    var seg = shown * N, idx = Math.min(N - 1, Math.floor(seg)), f = seg - idx, busy = false;
    vs.forEach(function (v, i) {
      var d = durs[i]; if (!d) return;
      var local = i < idx ? 1 : i > idx ? 0 : f, o = 0;
      if (i === idx) o = Math.min(1, f / .12 + (idx === 0 ? 1 : 0)) * (idx === N - 1 ? 1 : Math.min(1, (1 - f) / .12));
      v.style.opacity = o.toFixed(3);
      var near = Math.abs(i - seg + .5) < 1.2;
      if (near && !v.seeking) { var want = Math.min(local, .995) * d; if (Math.abs(v.currentTime - want) > .03) { try { v.currentTime = want; } catch (e) {} } }
      if (near) v.style.transform = 'scale(' + (1.04 + (i === idx ? f : i < idx ? 1 : 0) * .14) + ') translate3d(0,0,0)';
      if (near && Math.abs(v.currentTime - local * d) > .05) busy = true;
    });
    mx += (tx - mx) * .08; my += (ty - my) * .08;
    var rx = small ? Math.sin(shown * 18) * 1.5 : -my * 6, ry = small ? Math.cos(shown * 18) * 2 : mx * 8;
    stage.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(' + (shown * 40).toFixed(1) + 'px)';
    bar.style.transform = 'scaleX(' + shown + ')'; hint.style.opacity = shown > .02 ? 0 : 1;
    if (idx !== cur) { cur = idx; sc.forEach(function (e, j) { e.classList.toggle('on', j === idx); e.classList.toggle('out', j < idx); }); }
    if (Math.abs(p - shown) > .0003 || busy || Math.abs(tx - mx) > .002 || Math.abs(ty - my) > .002) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
})();
