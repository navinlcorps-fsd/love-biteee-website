// Browser script, ported from the old public/content.js. Behaviour unchanged.
export {};
type Content = { items?: { k?: string; o: string; r: string }[]; price?: number; change_price?: number; delivery_std?: string; delivery_review?: string; banner?: { text: string; link?: string }; faq_extra?: { q: string; a: string }[] };
type Review = { rating: number; body: string; display_name: string; city?: string };
// Applies what the content editor controls (changed wording and photos, prices, delivery times, banner, extra FAQs, approved
// customer reviews) and reports browser errors. Loaded on every public page. If the editor has nothing saved, nothing changes.
(function () {
  var norm = function (s: string | null) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var el = function <K extends keyof HTMLElementTagNameMap>(t: K, c?: string, x?: string): HTMLElementTagNameMap[K] { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  // ---- error reporting (at most 3 per page view) ----
  var sent = 0;
  function report(msg: unknown, stack: unknown) {
    if (sent >= 3 || !msg) return; sent++;
    try { fetch('/api/client-error', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: String(msg).slice(0, 300), stack: String(stack || '').slice(0, 1500), url: location.pathname }) }); } catch (e) { /* ignore */ }
  }
  window.addEventListener('error', function (e) { if (e.filename && e.filename.indexOf(location.origin) !== 0) return; report(e.message, e.error && e.error.stack); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; report('Unhandled: ' + (r && r.message || r), r && r.stack); });

  // The banner and live-review styles live in home.css / app.css (a strict Content-Security-Policy forbids injecting a <style> tag here).

  function textNodes(fn: (n: Text) => void) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode && n.parentNode.nodeName; return /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p || '') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), n: Node | null, list: Text[] = [];
    while ((n = w.nextNode())) list.push(n as Text); list.forEach(fn);
  }
  function apply(c: Content) {
    // changed wording and photos (matched by the original text or photo path)
    var txt: Record<string, string> = {}, img: Record<string, string> = {}; (c.items || []).forEach(function (i) { (i.k === 'image' ? img : txt)[i.o] = i.r; });
    if (Object.keys(txt).length) document.querySelectorAll('h1,h2,h3,h4,p,li,summary,blockquote,figcaption').forEach(function (e) { if (e.children.length) return; var r = txt[norm(e.textContent)]; if (r != null) e.textContent = r; });
    if (Object.keys(img).length) document.querySelectorAll('img[src]').forEach(function (e) {
      var r = img[e.getAttribute('src') as string]; if (!r) return; e.removeAttribute('srcset'); (e as HTMLImageElement).src = r;
      var pic = e.parentNode; if (pic && pic.nodeName === 'PICTURE') pic.querySelectorAll('source').forEach(function (s) { s.remove(); });
    });
    // prices and delivery times
    var fmt = function (n: number | undefined) { return '₹' + Number(n).toLocaleString('en-IN'); };
    var reps: [RegExp, string][] = [];
    if (c.price !== 911) reps.push([/₹\s?911(?!\d)/g, fmt(c.price)]);
    if (c.change_price !== 99) reps.push([/₹\s?99(?![\d,])/g, fmt(c.change_price)]);
    if (c.delivery_std && c.delivery_std !== '6 to 12 hours') reps.push([/6 to 12 hours/g, c.delivery_std]);
    if (c.delivery_review && c.delivery_review !== '24 to 48 hours') reps.push([/24 to 48 hours/g, c.delivery_review]);
    if (reps.length) textNodes(function (n) { var v = n.nodeValue || '', o = v; reps.forEach(function (r) { v = v.replace(r[0], r[1]); }); if (v !== o) n.nodeValue = v; });
    // announcement banner
    if (c.banner) { var bn = c.banner, b = el('div', 'lb-banner'); b.setAttribute('role', 'status'); b.append(document.createTextNode(bn.text)); if (bn.link) { var a = el('a', '', 'Learn more'); a.href = bn.link; b.append(a); } document.body.prepend(b); }
    // extra questions and answers
    var extra = c.faq_extra || []; if (extra.length) document.querySelectorAll('.faq').forEach(function (f) { extra.forEach(function (q) { var d = el('details'); d.append(el('summary', '', q.q), el('p', '', q.a)); f.append(d); }); });
  }
  function liveReviews() {
    var p = location.pathname.replace(/\/+$/, ''); if (p !== '' && p !== '/index' && p !== '/index.html') return;
    var fq = document.getElementById('faq'); if (!fq || document.getElementById('reviews')) return; var faq = fq;
    fetch('/api/reviews').then(function (r) { return r.json(); }).then(function (d: { items?: Review[] }) {
      if (!d.items || !d.items.length) return;
      var s = el('section', 'sec'), w = el('div', 'wrap'), h2 = el('h2'), sp = el('span', '', 'What customers say'), g = el('div', 'rlive'); s.id = 'reviews'; h2.append(sp); w.append(h2, g); s.append(w);
      d.items.forEach(function (r) { var q = el('blockquote'); q.append(el('div', 'st', '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating)), el('p', '', '“' + r.body + '”'), el('cite', '', r.display_name + (r.city ? ', ' + r.city : ''))); g.append(q); });
      faq.parentNode!.insertBefore(s, faq);
    }).catch(function () { /* no reviews yet */ });
  }
  fetch('/api/content').then(function (r) { return r.ok ? r.json() : null; }).then(function (c: Content | null) { if (c) { window.LB_CONTENT = c as Json; apply(c); } }).catch(function () { /* page works without it */ });
  liveReviews();
})();
