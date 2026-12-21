/* Design-preview only: shows labelled sample testimonials on the preview and local hosts.
   On any other host (the live site) the section stays hidden and the sample data is never loaded. */
(function () {
  var h = location.hostname, ok = /^preview\./.test(h) || h === 'localhost' || h === '127.0.0.1';
  var sec = document.getElementById('voices'); if (!sec || !ok) return;
  sec.hidden = false;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'samples.css?v=4'; document.head.appendChild(l);
  var s = document.createElement('script'); s.src = 'reviews.js?v=17'; s.defer = true; document.body.appendChild(s);
})();
