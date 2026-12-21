// Two-step login for doctor and admin accounts (authenticator app, 6-digit code). Uses Supabase Auth MFA (TOTP).
// LBMfa.run(box, done): shows set-up (first time) or the code box, and calls done() once the session is two-step verified.
(function () {
  function h(tag, attrs) { var e = document.createElement(tag); for (var k in (attrs || {})) { if (k === 'class') e.className = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); } return e; }
  function verify(factorId, code) {
    return LBAuth.gotrue('factors/' + factorId + '/challenge', 'POST', {}).then(function (c) {
      if (!c.ok) return { error: 'Could not start the check. Try again.' };
      return LBAuth.gotrue('factors/' + factorId + '/verify', 'POST', { challenge_id: c.j.id, code: String(code).replace(/\s/g, '') }).then(function (v) {
        if (!v.ok) return { error: 'That code is not right. Wait for the next code and try again.' };
        LBAuth.setSession(v.j); return {};
      });
    });
  }
  function codeBox(msg, onGo) {
    var inp = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '7', placeholder: '6-digit code', 'aria-label': '6-digit code' });
    var go = function () { if (!/^\s*\d{3}\s?\d{3}\s*$/.test(inp.value)) { msg.textContent = 'Enter the 6 digits from your app.'; return; } msg.textContent = 'Checking…'; onGo(inp.value); };
    inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } };
    return { inp: inp, btn: h('button', { type: 'button', onclick: go }, 'Confirm') };
  }
  function enroll(box, factors, done) {
    var msg = h('p', { class: 'meta', role: 'status' });
    box.append(h('h3', {}, 'Set up two-step login'), h('p', {}, 'Doctor and admin accounts need a second step. Install an authenticator app (Google Authenticator, Microsoft Authenticator or Authy), scan the picture, then type the 6-digit code it shows.'), msg);
    var stale = (factors || []).filter(function (f) { return f.status !== 'verified'; });
    Promise.all(stale.map(function (f) { return LBAuth.gotrue('factors/' + f.id, 'DELETE'); })).then(function () {
      return LBAuth.gotrue('factors', 'POST', { factor_type: 'totp', friendly_name: 'Love biteee ' + Date.now().toString(36), issuer: 'Love biteee' });
    }).then(function (r) {
      if (!r.ok) { msg.textContent = 'Could not start the set-up. ' + ((r.j && (r.j.msg || r.j.message)) || ''); return; }
      var cb = codeBox(msg, function (code) { verify(r.j.id, code).then(function (x) { if (x.error) msg.textContent = x.error; else done(); }); });
      box.append(h('img', { src: /^data:/.test(r.j.totp.qr_code) ? r.j.totp.qr_code : 'data:image/svg+xml;utf-8,' + encodeURIComponent(r.j.totp.qr_code), alt: 'QR code to scan with your authenticator app', width: '200', height: '200', style: 'background:#fff;padding:8px;border-radius:12px;display:block;margin:10px 0' }),
        h('p', { class: 'meta' }, 'Cannot scan? Type this key into the app: ', h('b', {}, r.j.totp.secret)), cb.inp, h('div', { class: 'acts' }, cb.btn));
    });
  }
  window.LBMfa = {
    run: function (box, done) {
      box.replaceChildren(); var msg = h('p', { class: 'meta', role: 'status' });
      LBAuth.gotrue('user', 'GET').then(function (u) {
        if (!u.ok) { box.append(h('p', {}, 'Please sign in again.')); return; }
        var ok = ((u.j && u.j.factors) || []).filter(function (f) { return f.factor_type === 'totp' && f.status === 'verified'; })[0];
        if (!ok) return enroll(box, (u.j && u.j.factors) || [], done);
        var cb = codeBox(msg, function (code) { verify(ok.id, code).then(function (x) { if (x.error) msg.textContent = x.error; else done(); }); });
        box.append(h('h3', {}, 'Two-step login'), h('p', {}, 'Open your authenticator app and type the 6-digit code for Love biteee.'), cb.inp, h('div', { class: 'acts' }, cb.btn), msg);
        cb.inp.focus();
      });
    }
  };
})();
