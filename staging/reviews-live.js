/* Shows real, approved reviews only. With none yet, the whole section stays hidden. */
(function () {
  var sec = document.getElementById('reviews2'); if (!sec || !window.fetch) return;
  fetch('/api/reviews').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.count || !d.items || !d.items.length) return;
    var s = document.getElementById('rv2s'), g = document.getElementById('rv2g');
    s.textContent = d.average.toFixed(1) + ' out of 5, from ' + d.count + (d.count === 1 ? ' review' : ' reviews');
    d.items.forEach(function (r) {
      var c = document.createElement('article'); c.className = 'rv2c';
      var st = document.createElement('div'); st.className = 'rv2st'; st.setAttribute('aria-label', r.rating + ' out of 5'); st.textContent = '★★★★★'.slice(0, r.rating) + '☆☆☆☆☆'.slice(0, 5 - r.rating);
      var p = document.createElement('p'); p.textContent = '“' + r.body + '”';
      var n = document.createElement('b'); n.textContent = r.display_name + (r.city ? ', ' + r.city : '');
      c.append(st, p, n); g.appendChild(c);
    });
    sec.hidden = false;
  }).catch(function () {});
})();
