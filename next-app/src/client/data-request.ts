// Browser script, ported from the old public/data-request.js. Behaviour unchanged.
import { need } from './lib/dom';
(function () {
  var form = document.getElementById('drform') as HTMLFormElement | null; if (!form) return; var f = form;
  var ts = document.createElement('div'); ts.hidden = true; need('button[type=submit]', f).before(ts); var token: string | null = '', tsw: TurnstileWidget | null = null;
  window.LBTurnstile && LBTurnstile.mount(ts, function (t) { token = t; }).then(function (w) { tsw = w; });
  var msg = document.createElement('p'); msg.setAttribute('role', 'status'); msg.style.marginTop = '12px'; f.append(msg);
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var g = function (n: string) { var el = f.elements.namedItem(n) as HTMLInputElement | null; return el ? el.value : ''; };
    var body = { email: g('email'), kind: g('kind'), details: g('details'), website: g('website'), ok: !!((f.elements.namedItem('ok') as HTMLInputElement | null)?.checked), turnstile: token };
    if (!body.ok) { msg.textContent = 'Please tick the box to confirm.'; return; }
    var btn = f.querySelector('button[type=submit],button:not([type])') as HTMLButtonElement | null; if (btn) btn.disabled = true;
    fetch('/api/privacy-request', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j: { mode?: string }) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { msg.textContent = x.ok ? (x.j.mode === 'offline' ? 'We could not store your request right now. Please try again later.' : 'Thanks. We have your request and will reply by email within 30 days.') : 'Could not send. Please check the email and try again.'; if (x.ok) f.reset(); if (tsw) tsw.reset(); })
      .catch(function () { msg.textContent = 'Could not send your request. Please check your connection and try again.'; })
      .finally(function () { if (btn) btn.disabled = false; });
  });
})();
