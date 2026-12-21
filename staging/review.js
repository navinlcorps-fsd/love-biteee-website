(function () {
  var $ = function (s) { return document.querySelector(s); }, tok = '', cfg;
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
  fetch('/api/config').then(function (r) { return r.json(); }).then(function (c) { cfg = c; if (!c.supabaseUrl) $('#st').textContent = 'Supabase is not configured yet (see .dev.vars).'; });
  $('#lg').addEventListener('submit', function (e) {
    e.preventDefault(); if (!cfg || !cfg.supabaseUrl) return;
    fetch(cfg.supabaseUrl + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: cfg.anonKey, 'content-type': 'application/json' }, body: JSON.stringify({ email: $('#em').value, password: $('#pw').value }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.access_token) { $('#st').textContent = 'Sign in failed.'; return; } tok = j.access_token; $('#lg').hidden = true; load(); loadRv(); });
  });
  function loadRv() {
    var box = document.getElementById('rvq'); if (!box) { box = document.createElement('div'); box.id = 'rvq'; $('#list').after(box); }
    fetch('/api/reviews?pending=1', { headers: { authorization: 'Bearer ' + tok } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return; box.innerHTML = '<h2>Customer reviews waiting: ' + j.items.length + '</h2>';
      j.items.forEach(function (r) {
        var d = document.createElement('div'); d.className = 'it';
        d.innerHTML = '<b>' + esc(r.display_name) + (r.city ? ', ' + esc(r.city) : '') + '</b> · ' + r.rating + ' of 5<p>' + esc(r.body) + '</p><button class="ok">Show on website</button><button class="no">Reject</button>';
        var act = function (dec) { fetch('/api/reviews', { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify({ action: 'moderate', id: r.id, decision: dec }) }).then(loadRv); };
        d.querySelector('.ok').onclick = function () { act('approve'); }; d.querySelector('.no').onclick = function () { act('reject'); };
        box.append(d);
      });
    });
  }
  function load() {
    fetch('/api/review', { headers: { authorization: 'Bearer ' + tok } }).then(function (r) { if (r.status === 401) { $('#st').textContent = 'This account is not a reviewer.'; return null; } return r.json(); }).then(function (j) {
      if (!j) return; $('#st').textContent = j.items.length + ' plan(s) waiting.'; var box = $('#list'); box.innerHTML = '';
      j.items.forEach(function (o) {
        var d = document.createElement('div'); d.className = 'it';
        var days = o.plan_json.days.map(function (dy, i) { return 'Day ' + (i + 1) + '\n' + dy.meals.map(function (m) { return '  ' + m.label + ': ' + m.items.map(function (x) { return x.name + ' ' + x.grams + 'g'; }).join(', '); }).join('\n'); }).join('\n');
        d.innerHTML = '<b>' + esc(o.customers.name) + '</b> · ' + esc(o.plan_key) + '<p>Why review: ' + esc((o.reasons || []).join('; ')) + '</p><pre>' + esc(JSON.stringify(o.profile)) + '\n\n' + esc(days) + '</pre><textarea placeholder="Note to the customer (optional)" maxlength="600"></textarea><button class="ok">Approve and email</button><button class="no">Reject</button>';
        var act = function (a) { fetch('/api/review', { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify({ id: o.id, action: a, notes: d.querySelector('textarea').value }) }).then(load); };
        d.querySelector('.ok').onclick = function () { act('approve'); }; d.querySelector('.no').onclick = function () { act('reject'); };
        box.append(d);
      });
    });
  }
})();
