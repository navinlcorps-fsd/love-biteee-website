// Content editor screens for the review dashboard: customer reviews, website content (settings, page text, photos, blog) and errors.
(function () {
  var api = function (p, b) { return LBAuth.api(p, b); };
  function h(tag, attrs) { var e = document.createElement(tag); for (var k in (attrs || {})) { if (k === 'class') e.className = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); } return e; }
  var norm = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var PAGES = [['index.html', 'Home'], ['plans.html', 'Plans'], ['how-it-works.html', 'How it works'], ['why-us.html', 'Why us'], ['programs.html', 'Conditions'], ['programs/weight-loss.html', 'Weight loss'], ['programs/muscle-gain.html', 'Muscle gain'], ['programs/eat-better.html', 'Eat better'], ['programs/pcos.html', 'PCOS'], ['programs/thyroid.html', 'Thyroid'], ['programs/diabetes.html', 'Diabetes'], ['contact.html', 'Contact'], ['privacy.html', 'Privacy policy'], ['terms.html', 'Terms'], ['refund.html', 'Refunds and changes']];
  var notReady = function (r) { return r.status === 503 ? h('p', { class: 'meta' }, 'The content tables are not created yet. Run the 0006 SQL file in Supabase (SQL Editor), then reload.') : null; };
  var FIELD = 'font:inherit;padding:10px;border:1.5px solid #CDBF9F;border-radius:10px;width:100%;margin:6px 0;background:#fff';
  var lab = function (t, el) { return h('label', { style: 'display:block;font-weight:600;margin-top:10px' }, t, el); };
  var input = function (v, attrs) { var e = h('input', attrs || {}); e.value = v == null ? '' : v; e.style.cssText = FIELD; return e; };
  var area = function (v, rows) { var e = h('textarea', { rows: String(rows || 3) }); e.value = v || ''; e.style.cssText = FIELD; return e; };

  // ---------- customer reviews (all staff) ----------
  function reviews(box, st) {
    st.textContent = 'Reviews wait here until you approve them. Approved ones appear on the home page.';
    api('/api/reviews?pending=1').then(function (r) {
      var items = (r.j && r.j.items) || []; if (!items.length) { st.textContent = 'No reviews waiting.'; return; }
      items.forEach(function (q) {
        var go = function (d) { api('/api/reviews', { action: 'moderate', id: q.id, decision: d }).then(function () { reviews(box.replaceChildren() || box, st); }); };
        box.append(h('div', { class: 'it' }, h('h3', {}, '★'.repeat(q.rating) + '☆'.repeat(5 - q.rating) + '  ' + q.display_name + (q.city ? ', ' + q.city : '')), h('p', {}, q.body), h('div', { class: 'acts' }, h('button', { type: 'button', onclick: function () { go('approve'); } }, 'Approve'), h('button', { type: 'button', style: 'background:#6A5E55', onclick: function () { go('reject'); } }, 'Reject'))));
      });
    });
  }

  // ---------- errors (admin) ----------
  function errors(box, st) {
    st.textContent = 'Errors from the server and from visitors\' browsers, newest first. You are also emailed about new ones.';
    api('/api/cms?what=errors').then(function (r) {
      var nr = notReady(r); if (nr) { box.append(nr); return; }
      var items = (r.j && r.j.items) || []; if (!items.length) { st.textContent = 'No errors recorded.'; return; }
      items.forEach(function (e) { box.append(h('div', { class: 'it' }, h('div', { class: 'meta' }, new Date(e.created_at).toLocaleString('en-IN') + ' · ' + e.source + (e.url ? ' · ' + e.url : '')), h('p', { style: 'margin:4px 0;font-weight:600' }, e.message), e.stack ? h('details', {}, h('summary', {}, 'Details'), h('pre', { style: 'white-space:pre-wrap;font-size:12px' }, e.stack)) : null)); });
    });
  }

  // ---------- website content (admin) ----------
  function website(box, st) {
    st.textContent = '';
    var sub = h('div', { class: 'tabs' }), body = h('div', {}), cur = null;
    var T = [['Settings', settings], ['Page text', pageText], ['Photos', photos], ['Blog', blog]];
    T.forEach(function (t) { var b = h('button', { type: 'button', onclick: function () { show(t); } }, t[0]); t.b = b; sub.append(b); });
    function show(t) { cur = t; T.forEach(function (x) { x.b.classList.toggle('on', x === t); }); body.replaceChildren(); t[1](body); }
    box.append(sub, body); show(T[0]);
  }

  function settings(box) {
    api('/api/cms?what=settings').then(function (r) {
      var nr = notReady(r); if (nr) { box.append(nr); return; }
      var s = r.j.settings, msg = h('p', { class: 'meta', role: 'status' });
      var price = input(s.price, { type: 'number', min: '1', max: '100000', step: '1' }), chg = input(s.change_price, { type: 'number', min: '1', max: '100000', step: '1' });
      var d1 = input(s.delivery_std, { maxlength: '40' }), d2 = input(s.delivery_review, { maxlength: '40' });
      var on = h('input', { type: 'checkbox' }); on.checked = !!(s.banner && s.banner.on); on.style.cssText = 'width:auto;margin:0 8px 0 0;display:inline-block;vertical-align:middle';
      var bt = input(s.banner && s.banner.text, { maxlength: '200', placeholder: 'e.g. Festival offer: free dietitian call this week' }), bl = input(s.banner && s.banner.link, { placeholder: 'Optional link, e.g. /plans.html' });
      var faqs = h('div', {}), faq = (s.faq_extra || []).slice();
      function drawFaq() { faqs.replaceChildren(); faq.forEach(function (f, i) { var q = input(f.q, { placeholder: 'Question', maxlength: '200' }), a = area(f.a, 3); q.oninput = function () { f.q = q.value; }; a.oninput = function () { f.a = a.value; }; faqs.append(h('div', { class: 'it' }, q, a, h('button', { type: 'button', onclick: function () { faq.splice(i, 1); drawFaq(); } }, 'Remove'))); }); }
      drawFaq();
      var save = h('button', { type: 'button', onclick: function () {
        msg.textContent = 'Saving…';
        api('/api/cms', { action: 'settings_save', price: +price.value, change_price: +chg.value, delivery_std: d1.value, delivery_review: d2.value, banner: { on: on.checked, text: bt.value, link: bl.value }, faq_extra: faq }).then(function (x) { msg.textContent = x.ok ? 'Saved. Visitors see it within a minute.' : x.j.error === 'bad_price' ? 'Enter whole-rupee prices between 1 and 100000.' : 'Could not save.'; });
      } }, 'Save settings');
      box.append(h('div', { class: 'it' }, h('h3', {}, 'Prices'), h('p', { class: 'meta' }, 'The price you set here is shown everywhere on the site and is the amount charged at checkout. Plans already paid keep the price they paid. Search-engine descriptions inside the pages may show the old price until the page code is updated.'), lab('Plan price (₹)', price), lab('Change price after 7 days (₹)', chg)),
        h('div', { class: 'it' }, h('h3', {}, 'Delivery times'), h('p', { class: 'meta' }, 'These words replace the delivery times shown on the site. Write them the same way, for example "6 to 12 hours".'), lab('Plans without a medical condition', d1), lab('Plans with a medical condition or allergy', d2)),
        h('div', { class: 'it' }, h('h3', {}, 'Announcement banner'), h('label', { style: 'display:block;margin:6px 0' }, on, ' Show the banner at the top of every page'), bt, bl),
        h('div', { class: 'it' }, h('h3', {}, 'Extra questions and answers'), h('p', { class: 'meta' }, 'Added to the end of the questions on the home and plans pages. To change the existing ones, use Page text.'), faqs, h('button', { type: 'button', onclick: function () { faq.push({ q: '', a: '' }); drawFaq(); } }, 'Add a question')),
        h('div', { class: 'acts' }, save), msg);
    });
  }

  function loadPage(path) { return fetch('/' + path).then(function (r) { return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); }); }
  function pagePicker(box, onPick) {
    var sel = h('select', { 'aria-label': 'Page' }); sel.style.cssText = FIELD; PAGES.forEach(function (p) { sel.append(h('option', { value: p[0] }, p[1])); });
    var out = h('div', {}); box.append(sel, out); sel.onchange = function () { onPick(sel.value, out); }; onPick(sel.value, out);
  }

  function pageText(box) {
    box.append(h('p', { class: 'meta' }, 'Pick a page, change any wording, then Save beside it. "Back to original" removes your change. Only plain wording can be edited here; links, prices and delivery times are controlled by Settings.'));
    api('/api/cms?what=content').then(function (r) {
      var nr = notReady(r); if (nr) { box.append(nr); return; }
      var over = {}; ((r.j && r.j.items) || []).forEach(function (i) { if (i.kind === 'text') over[i.id] = i.replacement; });
      pagePicker(box, function (path, out) {
        out.replaceChildren(h('p', { class: 'meta' }, 'Loading…'));
        loadPage(path).then(function (doc) {
          out.replaceChildren(); var root = doc.querySelector('main') || doc.body, seen = {};
          root.querySelectorAll('h1,h2,h3,h4,p,li,summary,blockquote,figcaption').forEach(function (el) {
            if (el.children.length || el.closest('script,style,noscript,svg')) return;
            var o = norm(el.textContent); if (o.length < 3 || seen[o]) return; seen[o] = 1;
            var cur = over[o] != null ? over[o] : o, ta = area(cur, Math.min(6, Math.max(1, Math.ceil(cur.length / 70)))), msg = h('span', { class: 'meta' }), row = h('div', { class: 'it', style: 'padding:10px 14px;margin:8px 0' });
            var save = h('button', { type: 'button', onclick: function () { send(ta.value); } }, 'Save'), reset = h('button', { type: 'button', style: 'background:#6A5E55', onclick: function () { send(''); } }, 'Back to original');
            function send(v) { msg.textContent = 'Saving…'; api('/api/cms', { action: 'content_save', kind: 'text', original: o, replacement: v === o ? '' : norm(v) }).then(function (x) { msg.textContent = x.ok ? (v && v !== o ? 'Saved.' : 'Back to original.') : 'Could not save.'; if (x.ok) { if (v && v !== o) over[o] = norm(v); else { delete over[o]; ta.value = o; } } }); }
            row.append(h('div', { class: 'meta' }, el.tagName === 'SUMMARY' ? 'Question' : el.tagName.toLowerCase()), ta, h('div', { class: 'acts' }, save, reset, ' ', msg)); out.append(row);
          });
          if (!out.children.length) out.append(h('p', { class: 'meta' }, 'No editable text found on this page.'));
        });
      });
    });
  }

  function upload(file) {
    return LBAuth.token().then(function (t) { return fetch('/api/cms-upload', { method: 'POST', headers: { authorization: 'Bearer ' + t, 'content-type': file.type || 'application/octet-stream' }, body: file }); }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
  }
  var UPERR = { too_big: 'The photo is over 2 MB. Make it smaller.', bad_type: 'Only JPG, PNG or WebP photos.', slow_down: 'Too many uploads. Try later.' };

  function photos(box) {
    box.append(h('p', { class: 'meta' }, 'Pick a page and replace any photo. JPG, PNG or WebP, up to 2 MB. Photos with people need that person\'s written permission.'));
    api('/api/cms?what=content').then(function (r) {
      var nr = notReady(r); if (nr) { box.append(nr); return; }
      var over = {}; ((r.j && r.j.items) || []).forEach(function (i) { if (i.kind === 'image') over[i.id] = i.replacement; });
      pagePicker(box, function (path, out) {
        out.replaceChildren(h('p', { class: 'meta' }, 'Loading…'));
        loadPage(path).then(function (doc) {
          out.replaceChildren(); var seen = {};
          doc.querySelectorAll('img[src]').forEach(function (im) {
            var src = im.getAttribute('src'); if (!src || /^data:/.test(src) || seen[src] || /^brand\/|logo|icon/i.test(src)) return; seen[src] = 1;
            var shown = over[src] || src, pic = h('img', { src: /^https?:/.test(shown) ? shown : '/' + shown.replace(/^\//, ''), alt: im.getAttribute('alt') || '', style: 'max-width:160px;max-height:120px;border-radius:10px;display:block' }), msg = h('span', { class: 'meta' });
            var file = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', 'aria-label': 'Choose a new photo' }); file.style.cssText = 'margin:8px 0;display:block';
            file.onchange = function () { var f = file.files[0]; if (!f) return; msg.textContent = 'Uploading…'; upload(f).then(function (u) { if (!u.ok) { msg.textContent = UPERR[u.j.error] || 'Upload failed.'; return; } return api('/api/cms', { action: 'content_save', kind: 'image', original: src, replacement: u.j.url }).then(function (x) { msg.textContent = x.ok ? 'Replaced.' : 'Could not save.'; if (x.ok) { over[src] = u.j.url; pic.src = u.j.url; } }); }); };
            var reset = h('button', { type: 'button', style: 'background:#6A5E55', onclick: function () { api('/api/cms', { action: 'content_save', kind: 'image', original: src, replacement: '' }).then(function () { delete over[src]; pic.src = '/' + src; msg.textContent = 'Back to original.'; }); } }, 'Back to original');
            out.append(h('div', { class: 'it', style: 'padding:10px 14px;margin:8px 0' }, pic, h('div', { class: 'meta' }, src + (im.getAttribute('alt') ? ' · ' + im.getAttribute('alt') : '')), file, h('div', { class: 'acts' }, reset, ' ', msg)));
          });
          if (!out.children.length) out.append(h('p', { class: 'meta' }, 'No photos on this page.'));
        });
      });
    });
  }

  function blog(box) {
    var list = h('div', {}), form = h('div', {});
    box.append(h('div', { class: 'acts' }, h('button', { type: 'button', onclick: function () { edit(null); } }, 'Write a new article')), form, list);
    function load() { list.replaceChildren(); api('/api/cms?what=posts').then(function (r) {
      var nr = notReady(r); if (nr) { list.append(nr); return; }
      var items = (r.j && r.j.items) || []; if (!items.length) list.append(h('p', { class: 'meta' }, 'No articles yet.'));
      items.forEach(function (p) { list.append(h('div', { class: 'it', style: 'padding:10px 14px' }, h('b', {}, p.title), ' ', h('span', { class: 'tag ' + (p.status === 'published' ? 'std' : 'med') }, p.status === 'published' ? 'Published' : 'Draft'), h('div', { class: 'acts' }, h('button', { type: 'button', onclick: function () { edit(p); } }, 'Edit'), p.status === 'published' ? h('a', { href: '/blog/' + p.slug, target: '_blank', rel: 'noopener', style: 'margin-left:8px' }, 'View') : null))); });
    }); }
    function edit(p) {
      form.replaceChildren(); p = p || {}; var msg = h('p', { class: 'meta', role: 'status' });
      var title = input(p.title, { maxlength: '140', placeholder: 'Title' }), slug = input(p.slug, { maxlength: '80', placeholder: 'web-address-of-article (optional)' }), ex = area(p.excerpt, 2), body = area(p.body, 14), cover = input(p.cover_url, { placeholder: 'https://… (or upload below)' });
      var st = h('select', { 'aria-label': 'Status' }, h('option', { value: 'draft' }, 'Draft (not public)'), h('option', { value: 'published' }, 'Published')); st.style.cssText = FIELD; st.value = p.status || 'draft';
      var up = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp' }); up.onchange = function () { var f = up.files[0]; if (!f) return; msg.textContent = 'Uploading…'; upload(f).then(function (u) { if (u.ok) { cover.value = u.j.url; msg.textContent = 'Photo uploaded. To put it inside the article write: ![describe the photo](' + u.j.url + ')'; } else msg.textContent = UPERR[u.j.error] || 'Upload failed.'; }); };
      var save = h('button', { type: 'button', onclick: function () {
        msg.textContent = 'Saving…';
        api('/api/cms', { action: 'post_save', id: p.id, title: title.value, slug: slug.value, excerpt: ex.value, body: body.value, cover_url: cover.value, status: st.value }).then(function (x) {
          if (x.ok) { msg.textContent = st.value === 'published' ? 'Saved and published at /blog/' + x.j.slug : 'Draft saved.'; p.id = x.j.id; slug.value = x.j.slug; load(); }
          else msg.textContent = { title_required: 'Add a title.', slug_taken: 'That web address is already used.', bad_slug: 'Use letters and numbers in the web address.' }[x.j.error] || 'Could not save.';
        });
      } }, 'Save');
      var del = p.id ? h('button', { type: 'button', style: 'background:#6A5E55', onclick: function () { if (confirm('Delete this article for good?')) api('/api/cms', { action: 'post_delete', id: p.id }).then(function () { form.replaceChildren(); load(); }); } }, 'Delete') : null;
      form.append(h('div', { class: 'it' }, h('h3', {}, p.id ? 'Edit article' : 'New article'), title, slug, lab('Short summary (shown in the list and in Google)', ex),
        lab('Article text', body), h('p', { class: 'meta' }, 'Leave a blank line between paragraphs. Start a line with ## for a heading, or - for a list item. **bold** and [link text](https://address) work.'), lab('Cover photo', cover), up, lab('Status', st), h('div', { class: 'acts' }, save, ' ', del), msg));
      form.scrollIntoView();
    }
    load();
  }

  window.LBCMS = { reviews: reviews, website: website, errors: errors };
})();
