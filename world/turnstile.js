// Cloudflare Turnstile helper. Resolves to null when no site key is configured (local or demo), so forms still work.
window.LBTurnstile = (function () {
  var cfg, loading;
  function config() { return cfg || (cfg = fetch('/api/config').then(function (r) { return r.json(); }).catch(function () { return {}; })); }
  function script() {
    if (window.turnstile) return Promise.resolve();
    return loading || (loading = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = ok; s.onerror = no; document.head.append(s); }));
  }
  // mount(el, onToken) -> Promise<{reset(), enabled}>
  function mount(el, onToken) {
    return config().then(function (c) {
      if (!c.turnstileSiteKey) { onToken(''); return { enabled: false, reset: function () {} }; }
      return script().then(function () {
        el.hidden = false; el.replaceChildren();
        var id = window.turnstile.render(el, { sitekey: c.turnstileSiteKey, theme: 'light', callback: onToken, 'expired-callback': function () { onToken(null); }, 'error-callback': function () { onToken(null); } });
        return { enabled: true, reset: function () { onToken(null); try { window.turnstile.reset(id); } catch (e) {} } };
      });
    }).catch(function () { onToken(''); return { enabled: false, reset: function () {} }; });
  }
  return { mount: mount };
})();
