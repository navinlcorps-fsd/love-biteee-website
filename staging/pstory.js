/* Page scroll story: injects a pinned, scroll-driven story after the page header. */
(function () {
  'use strict';
  var slug = location.pathname.replace(/^.*\//, '').replace(/\.html$/, '') || 'index';
  var M = 'media/';
  var S = {
    'how-it-works': [['01', 'Tell us about you', 'Two minutes. Your goal, your body, your food.', 'pg-h1'], ['02', 'We do the maths', 'Calories and protein, worked out before you pay.', 'pg-h2'], ['03', 'It lives in your phone', 'Your plan opens in your account, with a PDF.', 'pg-h3']],
    'plans': [['₹199', 'Starter', 'One day, ready to cook.', 'pg-pl1', '1 day'], ['₹399', 'Personal', 'A full week, planned.', 'pg-pl2', '7 days'], ['₹699', 'Plus', 'Two weeks, checked by a dietitian.', 'pg-pl3', '14 days']],
    'programs': [['01', 'Weight loss', 'Lighter, steady, sustainable.', 'pg-wl', 'programs/weight-loss.html'], ['02', 'Muscle gain', 'Protein from Indian plates.', 'pg-mg', 'programs/muscle-gain.html'], ['03', 'Eat better', 'Colour, variety, balance.', 'pg-eb', 'programs/eat-better.html'], ['04', 'PCOS', 'Gentle on hormones.', 'pg-pc', 'programs/pcos.html'], ['05', 'Thyroid', 'Food that supports it.', 'pg-th', 'programs/thyroid.html'], ['06', 'Diabetes', 'Steady sugar, real meals.', 'pg-db', 'programs/diabetes.html']]
  };
  var sc = S[slug], hd = document.querySelector('main .ph'); if (!sc || !hd) return;
  var priced = slug === 'plans', link = slug === 'programs';
  var h = '<div class="ps-stage"><i class="ps-bar"></i><div class="ps-dots">';
  sc.forEach(function () { h += '<i></i>'; }); h += '</div>';
  sc.forEach(function (s, i) {
    h += '<div class="ps-sc"><div class="ps-bg" style="background-image:url(' + M + s[3] + '.webp)"></div><div class="ps-copy"><div class="ps-n">' + (priced ? 'Plan ' + (i + 1) : s[0]) + '</div><h2>' + (priced ? s[1] : s[1]) + '</h2><p>' + s[2] + '</p>' + (link ? '<a href="' + s[4] + '">See the program</a>' : '') + '</div>' + (priced ? '<div class="ps-price">' + s[0] + '<small>' + s[4] + '</small></div>' : '') + '</div>';
  });
  h += '</div>';
  var el = document.createElement('section'); el.className = 'ps'; el.style.setProperty('--n', sc.length); el.innerHTML = h;
  hd.parentNode.insertBefore(el, hd.nextSibling);
  var scenes = [].slice.call(el.querySelectorAll('.ps-sc')), dots = [].slice.call(el.querySelectorAll('.ps-dots i')), cur = -1, tk = false;
  function upd() {
    tk = false;
    var r = el.getBoundingClientRect(), tot = el.offsetHeight - innerHeight, p = Math.max(0, Math.min(.9999, -r.top / tot)), n = scenes.length, i = Math.floor(p * n);
    el.style.setProperty('--sp', p.toFixed(4)); scenes[i].style.setProperty('--lp', (p * n - i).toFixed(3));
    if (i !== cur) { cur = i; scenes.forEach(function (s, j) { s.classList.toggle('on', j === i); }); dots.forEach(function (d, j) { d.classList.toggle('on', j === i); }); }
  }
  addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('resize', upd); upd();
})();
