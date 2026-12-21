/* Motion for every page: reveal on scroll, count-up numbers, gentle header-photo parallax. */
(function () {
  'use strict';
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sel = 'main section:not(.xh2):not(.gstrip) > .wrap > *, main .cards > *, main .pcards > *, main .plan, main .stp, main .others > *, main .panel, main .stats > div, main .band .bd > div, main .art .wrap > *, main .row > *, footer .fc > div';
  var els = [].slice.call(document.querySelectorAll(sel)).filter(function (e) { return !e.hasAttribute('data-r') && !e.closest('[data-r]') && !e.closest('.ph') && !e.closest('#story'); });
  els.forEach(function (e, i) { e.setAttribute('data-r2', ''); e.style.setProperty('--d', (i % 4) * 0.08 + 's'); });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); count(x.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  els.forEach(function (e) { io ? io.observe(e) : e.classList.add('in'); });
  function count(root) {
    [].slice.call(root.querySelectorAll('b, .big')).concat(root.matches('b,.big') ? [root] : []).forEach(function (b) {
      if (b.dataset.cnt || rm) return; var m = /^([\d,]+)(\+?)(.*)$/.exec(b.textContent.trim()); if (!m) return;
      var to = +m[1].replace(/,/g, ''); if (!to || to > 100000) return; b.dataset.cnt = 1; var t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - p, 3))); b.textContent = v.toLocaleString('en-IN') + m[2] + m[3]; if (p < 1) requestAnimationFrame(step); })(t0);
    });
  }
  var ph = document.querySelector('.ph');
  if (ph && !rm) { var tick = false; addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { var y = Math.min(60, scrollY * 0.12); ph.style.setProperty('--py', y + 'px'); tick = false; }); }, { passive: true }); }
})();
(function(){
  if (document.querySelector('.xh2')) document.body.classList.add('home');
  /* program pages: long reading and sources fold away until asked for */
  [['read','Read the full articles'],['src','Sources and references']].forEach(function(p){
    var s = p[0]==='read' ? document.getElementById('read') : document.querySelector('.srcs') && document.querySelector('.srcs').closest('section');
    if (!s || s.dataset.folded) return; s.dataset.folded = 1;
    var w = s.querySelector('.wrap'); if (!w) return;
    var h = w.querySelector('h2'); var d = document.createElement('details'); d.className = 'fold';
    var sm = document.createElement('summary'); sm.textContent = p[1]; d.appendChild(sm);
    [].slice.call(w.children).forEach(function(c){ if (c !== h) d.appendChild(c); });
    if (h) h.style.display = 'none'; w.appendChild(d);
  });
})();

(function(){
  /* each page header gets its own photo, so no image repeats across pages */
  var map={'plans':'food3','how-it-works':'food5','programs':'food6','weight-loss':'food1','muscle-gain':'food2','eat-better':'food4','pcos':'food7','thyroid':'food8','diabetes':'food9','credits':'food4'};
  var f=(location.pathname.split('/').pop()||'').replace('.html',''); var k=map[f];
  var ph=document.querySelector('.ph'); if(ph&&k){ph.style.setProperty('--phimg','url('+(location.pathname.indexOf('/programs/')>-1?'../':'')+'media/'+k+'.webp)');}
})();

(function(){
  var page=[].slice.call(document.querySelectorAll('main a.btn[href*="create-plan"], main .cta2 a'));
  var bars=[].slice.call(document.querySelectorAll('header .btn.s, .stick'));
  if(!page.length||!bars.length||!('IntersectionObserver' in window)) return;
  var vis=new Set();
  var io=new IntersectionObserver(function(en){en.forEach(function(e){e.isIntersecting?vis.add(e.target):vis.delete(e.target)});
    bars.forEach(function(b){b.classList.toggle('cta-off',vis.size>0)});},{threshold:.4});
  page.forEach(function(p){io.observe(p)});
})();
/* Reading-progress bar on every page */
(function () {
  if (document.querySelector('.sx') || document.querySelector('.ps')) return;
  var b = document.createElement('i'); b.style.cssText = 'position:fixed;left:0;top:0;height:3px;z-index:60;width:0;background:linear-gradient(90deg,#6FA83A,#F4C95D,#C23B63);pointer-events:none';
  document.body.appendChild(b); var t = false;
  function u() { t = false; var m = document.documentElement.scrollHeight - innerHeight; b.style.width = (m > 0 ? Math.min(100, scrollY / m * 100) : 0) + '%'; }
  addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(u); } }, { passive: true }); u();
})();
/* phones: one floating "Get my plan" button that steps aside whenever another plan button is on screen */
(function(){
  var f=(location.pathname.split('/').pop()||'index').replace('.html','');
  if(/^(create-plan|signup|app|review|data-request|404)$/.test(f)||document.querySelector('.stick')) return;
  var a=document.createElement('a'); a.className='btn stick'; a.href=(location.pathname.indexOf('/programs/')>-1?'../':'')+'create-plan.html'; a.textContent='Get my plan';
  document.body.appendChild(a);
  var page=[].slice.call(document.querySelectorAll('main a.btn[href*="create-plan"], .sx-cta a, .cta2 a'));
  if(!page.length||!('IntersectionObserver' in window)) return;
  var vis=new Set(), io=new IntersectionObserver(function(en){en.forEach(function(e){e.isIntersecting?vis.add(e.target):vis.delete(e.target)});a.classList.toggle('cta-off',vis.size>0);},{threshold:.4});
  page.forEach(function(p){io.observe(p)});
})();
