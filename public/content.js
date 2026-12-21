// Applies what the content editor controls (changed wording and photos, prices, delivery times, banner, extra FAQs, approved
// customer reviews) and reports browser errors. Loaded on every public page. If the editor has nothing saved, nothing changes.
(function () {
  var norm = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  // ---- error reporting (at most 3 per page view) ----
  var sent = 0;
  function report(msg, stack) {
    if (sent >= 3 || !msg) return; sent++;
    try { fetch('/api/client-error', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: String(msg).slice(0, 300), stack: String(stack || '').slice(0, 1500), url: location.pathname }) }); } catch (e) { /* ignore */ }
  }
  window.addEventListener('error', function (e) { if (e.filename && e.filename.indexOf(location.origin) !== 0) return; report(e.message, e.error && e.error.stack); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; report('Unhandled: ' + (r && r.message || r), r && r.stack); });

  var css = '.lb-banner{background:#8B1A40;color:#fff;text-align:center;padding:10px 16px;font:600 15px/1.4 system-ui,sans-serif}.lb-banner a{color:#fff;text-decoration:underline;margin-left:8px}' +
    '.rlive{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:18px}.rlive blockquote{margin:0;background:#fff;border:1px solid #EADFC7;border-radius:16px;padding:16px 18px}.rlive .st{color:#C98B00;letter-spacing:2px}.rlive cite{display:block;margin-top:8px;font-style:normal;font-weight:700;color:#5E524B}';
  var sty = el('style'); sty.textContent = css; document.head.append(sty);

  function textNodes(fn) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode && n.parentNode.nodeName; return /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), n, list = [];
    while ((n = w.nextNode())) list.push(n); list.forEach(fn);
  }
  function apply(c) {
    // changed wording and photos (matched by the original text or photo path)
    var txt = {}, img = {}; (c.items || []).forEach(function (i) { (i.k === 'image' ? img : txt)[i.o] = i.r; });
    if (Object.keys(txt).length) document.querySelectorAll('h1,h2,h3,h4,p,li,summary,blockquote,figcaption').forEach(function (e) { if (e.children.length) return; var r = txt[norm(e.textContent)]; if (r != null) e.textContent = r; });
    if (Object.keys(img).length) document.querySelectorAll('img[src]').forEach(function (e) {
      var r = img[e.getAttribute('src')]; if (!r) return; e.removeAttribute('srcset'); e.src = r;
      var pic = e.parentNode; if (pic && pic.nodeName === 'PICTURE') pic.querySelectorAll('source').forEach(function (s) { s.remove(); });
    });
    // prices and delivery times
    var fmt = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
    var reps = [];
    if (c.price !== 911) reps.push([/₹\s?911(?!\d)/g, fmt(c.price)]);
    if (c.change_price !== 99) reps.push([/₹\s?99(?![\d,])/g, fmt(c.change_price)]);
    if (c.delivery_std && c.delivery_std !== '6 to 12 hours') reps.push([/6 to 12 hours/g, c.delivery_std]);
    if (c.delivery_review && c.delivery_review !== '24 to 48 hours') reps.push([/24 to 48 hours/g, c.delivery_review]);
    if (reps.length) textNodes(function (n) { var v = n.nodeValue, o = v; reps.forEach(function (r) { v = v.replace(r[0], r[1]); }); if (v !== o) n.nodeValue = v; });
    // announcement banner
    if (c.banner) { var b = el('div', 'lb-banner'); b.setAttribute('role', 'status'); b.append(document.createTextNode(c.banner.text)); if (c.banner.link) { var a = el('a', '', 'Learn more'); a.href = c.banner.link; b.append(a); } document.body.prepend(b); }
    // extra questions and answers
    if ((c.faq_extra || []).length) document.querySelectorAll('.faq').forEach(function (f) { c.faq_extra.forEach(function (q) { var d = el('details'); d.append(el('summary', '', q.q), el('p', '', q.a)); f.append(d); }); });
  }
  function liveReviews() {
    var p = location.pathname.replace(/\/+$/, ''); if (p !== '' && p !== '/index' && p !== '/index.html') return;
    var faq = document.getElementById('faq'); if (!faq || document.getElementById('reviews')) return;
    fetch('/api/reviews').then(function (r) { return r.json(); }).then(function (d) {
      if (!d.items || !d.items.length) return;
      var s = el('section', 'sec'), w = el('div', 'wrap'), h2 = el('h2'), sp = el('span', '', 'What customers say'), g = el('div', 'rlive'); s.id = 'reviews'; h2.append(sp); w.append(h2, g); s.append(w);
      d.items.forEach(function (r) { var q = el('blockquote'); q.append(el('div', 'st', '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating)), el('p', '', '“' + r.body + '”'), el('cite', '', r.display_name + (r.city ? ', ' + r.city : ''))); g.append(q); });
      faq.parentNode.insertBefore(s, faq);
    }).catch(function () { /* no reviews yet */ });
  }
  fetch('/api/content').then(function (r) { return r.ok ? r.json() : null; }).then(function (c) { if (c) { window.LB_CONTENT = c; apply(c); } }).catch(function () { /* page works without it */ });
  liveReviews();
})();
