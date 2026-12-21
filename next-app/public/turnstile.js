"use strict";
(() => {
  // src/client/turnstile.ts
  window.LBTurnstile = /* @__PURE__ */ (function() {
    var cfg, loading;
    function config() {
      return cfg || (cfg = fetch("/api/config").then(function(r) {
        return r.json();
      }).catch(function() {
        return {};
      }));
    }
    function script() {
      if (window.turnstile) return Promise.resolve();
      return loading || (loading = new Promise(function(ok, no) {
        var s = document.createElement("script");
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        s.async = true;
        s.onload = ok;
        s.onerror = no;
        document.head.append(s);
      }));
    }
    function mount(el, onToken) {
      return config().then(function(c) {
        var key = c.turnstileSiteKey;
        if (!key) {
          onToken("");
          return { enabled: false, reset: function() {
          } };
        }
        return script().then(function() {
          el.hidden = false;
          el.replaceChildren();
          var id = window.turnstile.render(el, { sitekey: key, theme: "light", callback: onToken, "expired-callback": function() {
            onToken(null);
          }, "error-callback": function() {
            onToken(null);
          } });
          return { enabled: true, reset: function() {
            onToken(null);
            try {
              window.turnstile.reset(id);
            } catch (e) {
            }
          } };
        });
      }).catch(function() {
        onToken("");
        return { enabled: false, reset: function() {
        } };
      });
    }
    return { mount };
  })();
})();
