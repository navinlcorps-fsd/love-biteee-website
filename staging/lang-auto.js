/* First visit only: pick the language from the browser setting, then from the visitor's region.
   An explicit choice (the EN / language buttons) is saved by i18n-pages.js and always wins. */
(function () {
  var K = 'lb-lang';
  try { if (localStorage.getItem(K)) return; } catch (e) { return; }
  var langs = (navigator.languages && navigator.languages.length ? navigator.languages.join(',') : (navigator.language || '')).toLowerCase();
  var REGION = { TN: 'ta', PY: 'ta' };           /* add more languages here once translated: KL: 'ml', KA: 'kn', ... */
  function use(l, late) {
    try { localStorage.setItem(K, l); } catch (e) { return; }
    if (late) { var b = document.getElementById('l-' + l); if (b) b.click(); }
  }
  if (/(^|,)ta(-|,|$)/.test(langs)) { use('ta'); return; }
  if (!window.fetch) return;
  fetch('/api/geo').then(function (r) { return r.ok ? r.json() : null; }).then(function (g) {
    var l = g && g.country === 'IN' && REGION[g.region];
    if (!l) return;
    try { if (localStorage.getItem(K)) return; } catch (e) { return; }
    var go = function () { use(l, true); };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 300); }) : setTimeout(go, 300);
  }).catch(function () {});
})();
