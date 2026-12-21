// Browser script, ported from the old public/cta-bar.js. Behaviour unchanged.
export {};
// Thumb-reach "Create my plan" bar for phones. Shows on every page except the questionnaire.
(function () {
  'use strict';
  if (!matchMedia('(max-width:900px)').matches) { /* still add; CSS hides it on desktop */ }
  var bar = document.createElement('div');
  bar.className = 'ctabar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Create my plan');
  var a = document.createElement('a');
  a.href = '/create-plan'; a.textContent = 'Create my plan →';
  bar.appendChild(a); document.body.appendChild(bar);
  document.body.classList.add('hascta');
  var hero = document.querySelector('.hero2 .btn');
  function setShow(on: boolean) { bar.classList.toggle('on', on); }
  if (hero && 'IntersectionObserver' in window) {
    // On the home page, wait until the hero button has scrolled away.
    new IntersectionObserver(function (es) { setShow(!es[0].isIntersecting); }, { threshold: 0 }).observe(hero);
  } else { setShow(true); }
  // Hide the bar while the mobile menu is open (the menu toggles the 'open' class on #nav).
  var nav = document.getElementById('nav');
  if (nav && window.MutationObserver) {
    const nv = nav;
    new MutationObserver(function () { bar.classList.toggle('menu', nv.classList.contains('open')); })
      .observe(nv, { attributes: true, attributeFilter: ['class'] });
  }
})();
