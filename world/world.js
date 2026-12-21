(function(){if((innerWidth<=700||(matchMedia("(pointer:coarse)").matches&&Math.min(screen.width,screen.height)<=600))&&!document.querySelector('.dbar')&&!/lb_dev=d/.test(document.cookie)&&!/[?&]device=/.test(location.search)){location.replace(location.pathname+'?device=m'+location.hash)}})();
(function () {
  var vs = [].slice.call(document.querySelectorAll('#stage .v')), N = vs.length, sts = [].slice.call(document.querySelectorAll('.st')), world = document.getElementById('world'), bar = document.querySelector('.bar i'), stage = document.getElementById('stage');
  var W = [3.2, 1.4, 1.4, 1.4, 1.6, 1.6, 1.4], CUM = [0]; W.forEach(function (w) { CUM.push(CUM[CUM.length - 1] + w); });
  var small = innerWidth < 760 && (window.devicePixelRatio || 1) < 2, durs = [], shown = 0, raf = 0, cur = -1, mx = 0, my = 0, tx = 0, ty = 0, ready = 0, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function loadClip(i) {
    var v = vs[i]; if (!v) return; var url = small ? v.dataset.m : v.dataset.d;
    function set(u) { v.src = u; v.load(); }
    v.addEventListener('loadedmetadata', function () { durs[i] = v.duration || 8; if (i === 0) document.getElementById('load').classList.add('off'); kick(); loadClip(i + 1); });
    v.addEventListener('seeked', kick);
    fetch(url).then(function (r) { return r.blob(); }).then(function (b) { set(URL.createObjectURL(b)); }).catch(function () { set(url); });
  }
  loadClip(0);
  setTimeout(function () { document.getElementById('load').classList.add('off'); }, 4000);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; kick(); });
  var n = 0; [].slice.call(document.querySelectorAll('.st h1, .st h2')).forEach(function (h) { var out = ''; (function walk(node, em) { [].slice.call(node.childNodes).forEach(function (c) { if (c.nodeType === 3) c.textContent.split(/(\s+)/).forEach(function (t) { out += /^\s+$/.test(t) ? t : (t ? '<span class="w" style="--n:' + (n++) + '">' + t + '</span>' : ''); }); else if (c.nodeName === 'BR') out += '<br>'; else if (c.nodeName === 'EM') { out += '<em>'; walk(c); out += '</em>'; } }); })(h); h.innerHTML = out; n = 0; });

  var NUT = [{n:'Millet &amp; chickpea bowl',s:'1 bowl, fruit, greens',k:340,p:13,c:56,f:6,b:12},
    {n:'Idli, sambar &amp; chutney',s:'2 idlis, 1 bowl',k:210,p:8,c:40,f:3,b:4},
    {n:'Moong dal chilla',s:'2 chillas, curd, chutney',k:260,p:17,c:28,f:8,b:6},
    {n:'Dal, roti &amp; sabzi',s:'1 bowl, 1 roti, 1 serving',k:330,p:14,c:52,f:7,b:9},
    {n:'Vegetable upma',s:'1 bowl',k:230,p:7,c:38,f:6,b:5},
    {n:'Paneer &amp; sprouts bowl',s:'1 bowl',k:320,p:24,c:24,f:14,b:9},
    {n:'Ragi dosa &amp; buttermilk',s:'1 dosa, chutney, 1 glass',k:210,p:6,c:38,f:4,b:5}];
  var nut = document.createElement('aside'); nut.className = 'nut'; nut.setAttribute('aria-label', 'Approximate nutrition per serving'); document.body.appendChild(nut);
  var nutTimer = 0, nutAt = -1;
  function nutShow(i) {
    if (i === nutAt) return; nutAt = i; var d = NUT[i];
    nut.classList.remove('on'); clearInterval(nutTimer);
    if (!d) return;
    nut.innerHTML = '<b class="nn">' + d.n + '</b><span class="ns">' + d.s + ' &middot; approx.</span><div class="nr"><p><i data-t="' + d.k + '">0</i><em>kcal</em></p><p><i data-t="' + d.p + '">0</i><em>g protein</em></p><p><i data-t="' + d.c + '">0</i><em>g carbs</em></p><p><i data-t="' + d.f + '">0</i><em>g fat</em></p><p><i data-t="' + d.b + '">0</i><em>g fibre</em></p></div>';
    var els = [].slice.call(nut.querySelectorAll('i')), t0 = performance.now(), dur = 1100;
    requestAnimationFrame(function () { nut.classList.add('on'); });
    function step() { var q = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - q, 3); els.forEach(function (el) { el.textContent = Math.round(+el.dataset.t * e); }); if (q < 1) requestAnimationFrame(step); }
    if (reduce) els.forEach(function (el) { el.textContent = el.dataset.t; }); else step();
  }
  var dots = [].slice.call(document.querySelectorAll('.dots button'));
  dots.forEach(function (d) { d.addEventListener('click', function () { scrollTo({ top: (world.offsetHeight - innerHeight) * ((CUM[+d.dataset.go] + W[+d.dataset.go] / 2) / CUM[N]), behavior: 'smooth' }); }); });
  if (matchMedia('(hover:hover)').matches) [].slice.call(document.querySelectorAll('.pl a')).forEach(function (c) { c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.transform = 'perspective(700px) rotateX(' + (-((e.clientY - r.top) / r.height - .5) * 12) + 'deg) rotateY(' + (((e.clientX - r.left) / r.width - .5) * 14) + 'deg) translateZ(14px)'; }); c.addEventListener('pointerleave', function () { c.style.transform = ''; }); });
  function draw() {
    raf = 0; var tot = world.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, scrollY / tot)); shown += (p - shown) * (reduce ? 1 : .2); if (Math.abs(p - shown) < .0003) shown = p;
    var q = shown * CUM[N], idx = 0; while (idx < N - 1 && q >= CUM[idx + 1]) idx++; var f = Math.min(1, (q - CUM[idx]) / W[idx]), busy = false;
    vs.forEach(function (v, i) {
      var d = durs[i]; if (!d) return; var local = i < idx ? 1 : i > idx ? 0 : f, o = 0;
      if (i === idx) o = Math.min(1, f / .1 + (idx === 0 ? 1 : 0)) * (idx === N - 1 ? 1 : Math.min(1, (1 - f) / .1));
      v.style.opacity = o.toFixed(3);
      if (Math.abs(i - idx) <= 1) {
        if (!v.seeking) { var want = Math.min(local, .995) * d; if (Math.abs(v.currentTime - want) > .03) { try { v.currentTime = want; } catch (e) {} } }
        v.style.transform = 'scale(' + (1.0 + local * .06) + ')'; if (Math.abs(v.currentTime - local * d) > .06) busy = true;
      }
    });
    mx += (tx - mx) * .08; my += (ty - my) * .08;
    stage.style.transform = small ? 'none' : 'rotateX(' + (-my * 3).toFixed(2) + 'deg) rotateY(' + (mx * 4).toFixed(2) + 'deg)';
    bar.style.transform = 'scaleX(' + shown + ')';
    if (idx !== cur) { dots.forEach(function (d, k) { d.classList.toggle('on', k === idx); }); cur = idx; nutShow(idx); sts.forEach(function (e, j) { e.classList.toggle('on', j === idx); e.classList.toggle('past', j < idx); }); }
    if (Math.abs(p - shown) > .0003 || busy || Math.abs(tx - mx) > .002 || Math.abs(ty - my) > .002) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
})();
