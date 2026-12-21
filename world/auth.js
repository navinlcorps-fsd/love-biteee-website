/* Love biteee sign-in. Live mode talks to Supabase Auth (email + password, optional Google).
   With no Supabase keys configured it falls back to a local DEMO account so the flow can be previewed. */
(function () {
  'use strict';
  var K = 'lb_sess', DU = 'lb_demo_users', cfgP;
  function cfg() {
    return cfgP || (cfgP = fetch('/api/config').then(function (r) { return r.json(); }).catch(function () { return {}; })
      .then(function (c) { c.live = !!(c.supabaseUrl && c.anonKey); return c; }));
  }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function sess() { var s = read(K); return s && s.user ? s : null; }
  function save(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) { /* storage blocked */ } return s; }
  function gt(c, path, body, token) {
    return fetch(c.supabaseUrl.replace(/\/$/, '') + '/auth/v1' + path, {
      method: body ? 'POST' : 'GET',
      headers: { apikey: c.anonKey, 'content-type': 'application/json', authorization: 'Bearer ' + (token || c.anonKey) },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.msg || j.error_description || j.message || 'Something went wrong'); return j; }); });
  }
  function fromGotrue(j) {
    var u = j.user || j;
    return save({ token: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, user: { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0] } });
  }
  var A = {
    cfg: cfg, session: sess,
    signUp: function (name, email, pw) {
      return cfg().then(function (c) {
        if (c.live) return gt(c, '/signup', { email: email, password: pw, data: { name: name } }).then(function (j) { return j.access_token ? { session: fromGotrue(j) } : { confirm: true }; });
        var us = read(DU) || {}; email = email.toLowerCase();
        if (us[email]) throw new Error('This email already has an account. Please log in.');
        us[email] = { name: name, pw: pw, id: 'demo-' + btoa(email).replace(/=/g, '') }; localStorage.setItem(DU, JSON.stringify(us));
        return { session: save({ token: 'demo', user: { id: us[email].id, email: email, name: name } }) };
      });
    },
    signIn: function (email, pw) {
      return cfg().then(function (c) {
        if (c.live) return gt(c, '/token?grant_type=password', { email: email, password: pw }).then(fromGotrue);
        var u = (read(DU) || {})[email.toLowerCase()];
        if (!u || u.pw !== pw) throw new Error('Email or password is not right.');
        return save({ token: 'demo', user: { id: u.id, email: email.toLowerCase(), name: u.name } });
      });
    },
    reset: function (email) { return cfg().then(function (c) { if (!c.live) return; return gt(c, '/recover', { email: email }); }); },
    google: function () { return A_oauth('google'); },
    microsoft: function () { return A_oauth('azure'); },
    _unused: function () { return cfg().then(function (c) { location.href = c.supabaseUrl.replace(/\/$/, '') + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(location.origin + '/signup.html'); }); },
    fromHash: function () {
      var h = location.hash.replace(/^#/, ''); if (h.indexOf('access_token=') < 0) return Promise.resolve(null);
      var q = new URLSearchParams(h);
      return cfg().then(function (c) { return gt(c, '/user', null, q.get('access_token')).then(function (u) { history.replaceState(null, '', location.pathname + location.search); return fromGotrue({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token'), expires_in: +q.get('expires_in') || 3600, user: u }); }); }).catch(function () { return null; });
    },
    signOut: function () { try { localStorage.removeItem(K); } catch (e) { /* ignore */ } },
    token: function () {
      var s = sess(); if (!s) return Promise.resolve('');
      if (s.token === 'demo' || s.exp > Date.now() + 60000 || !s.refresh) return Promise.resolve(s.token);
      return cfg().then(function (c) { return gt(c, '/token?grant_type=refresh_token', { refresh_token: s.refresh }); }).then(function (j) { return fromGotrue(j).token; }).catch(function () { return s.token; });
    },
    headers: function () { return A.token().then(function (t) { return t && t !== 'demo' ? { authorization: 'Bearer ' + t } : {}; }); },
    require: function (next) { if (!sess()) { location.replace('signup.html?next=' + encodeURIComponent(next || (location.pathname.split('/').pop() || 'index.html') + location.search)); return false; } return true; },
    // saved plans: the server is the source of truth in live mode; demo mode keeps them in this browser
    saveLocal: function (o) { var s = sess(); if (!s) return; var k = 'lb_orders_' + s.user.id, a = read(k) || []; a.unshift(o); try { localStorage.setItem(k, JSON.stringify(a.slice(0, 10))); } catch (e) { /* full */ } },
    plans: function () {
      var s = sess(); if (!s) return Promise.resolve([]);
      return cfg().then(function (c) {
        if (!c.live) return read('lb_orders_' + s.user.id) || [];
        return A.headers().then(function (h) { return fetch('/api/my-plans', { headers: h }).then(function (r) { return r.ok ? r.json() : { orders: [] }; }); }).then(function (j) { return j.orders || []; }).catch(function () { return []; });
      });
    }
  };
  function A_oauth(p){return cfg().then(function(c){location.href=c.supabaseUrl.replace(/\/$/,'')+'/auth/v1/authorize?provider='+p+(p==='azure'?'&scopes=email':'')+'&redirect_to='+encodeURIComponent(location.origin+'/signup.html');});}
window.LBAuth = A;
  // header: a person icon that goes to the dashboard (or to sign-up when logged out)
  document.addEventListener('DOMContentLoaded', function () {
    var cta = document.querySelector('header a[href="create-plan.html"]'); if (!cta || document.querySelector('.acct')) return;
    var st = document.createElement('style'); st.textContent = '.acct{white-space:nowrap;flex:none;display:inline-flex;align-items:center;gap:8px;text-decoration:none;color:#8B1A40;font-weight:600;font-size:15px;padding:0 6px}.acct svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;padding:5px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 1.5px #EFE2CB}@media(max-width:1280px){.acct span{display:none}}@media(max-width:760px){.acct{display:none}}'; document.head.append(st);
    var a = document.createElement('a'); a.className = 'acct'; a.href = '/app.html';
    a.setAttribute('aria-label', sess() ? 'My account' : 'Log in');
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5"/></svg><span>' + (sess() ? 'My account' : 'Log in') + '</span>';
    cta.after(a);
  });
})();
