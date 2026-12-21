(function () {
  var s = document.getElementById('plate'); if (!s) return;
  var box = s.querySelector('.pl-box'), chip = s.querySelector('.pl-chip'), dots = [].slice.call(s.querySelectorAll('.pl-dots i')), cta = s.querySelector('.pl-cta'), ring = s.querySelector('.pl-ring');
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (rm) { s.classList.add('noanim'); return; }
  /* x, y, radius as % of the cropped plate box; name and what the food gives you (no numbers: those come from your own plan) */
  var P = [
    [31.0, 22.3, 17, 'Dal', 'Plant protein that keeps you full.'],
    [56.4, 15.2, 16, 'Sabzi', 'Fibre and colour from vegetables.'],
    [76.3, 31.3, 14, 'Curd', 'Calcium, and good for the gut.'],
    [51.0, 48.6, 18, 'Rice', 'Energy, in the portion that suits you.'],
    [69.2, 69.6, 20, 'Roti', 'Whole grain, counted for your goal.'],
    [32.1, 73.2, 17, 'Salad', 'Crunch and vitamins on the side.'],
    [58.0, 46.0, 62, 'Your plate, planned.', 'Every portion sized to your body and goal.']
  ];
  var n = P.length, cur = -1, tick = false;
  var lerp = function (a, b, t) { return a + (b - a) * t; }, ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  function setChip(i) {
    if (i === cur) return; cur = i;
    chip.classList.add('sw');
    setTimeout(function () { chip.querySelector('b').textContent = P[i][3]; chip.querySelector('span').textContent = P[i][4]; chip.classList.remove('sw'); }, 180);
    dots.forEach(function (d, j) { d.classList.toggle('on', j <= i); });
    cta.classList.toggle('show', i === n - 1);
  }
  function frame() {
    tick = false;
    var r = s.getBoundingClientRect(), tot = s.offsetHeight - innerHeight;
    var p = Math.max(0, Math.min(.9999, -r.top / tot)) * n;      /* 0..n */
    var i = Math.floor(p), f = ease(Math.min(1, Math.max(0, (p - i) * 1.6 - .15)));   /* hold, then glide to the next */
    var a = P[i], b = P[Math.min(n - 1, i + 1)];
    var x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), rad = lerp(a[2], b[2], f);
    box.style.setProperty('--x', x + '%'); box.style.setProperty('--y', y + '%'); box.style.setProperty('--r', rad + '%');
    ring.style.setProperty('--x', x + '%'); ring.style.setProperty('--y', y + '%'); ring.style.setProperty('--r', (rad * .6) + '%');
    ring.style.setProperty('--ro', i === n - 1 ? 0 : 1);
    setChip(f > .55 ? Math.min(n - 1, i + 1) : i);
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
})();
