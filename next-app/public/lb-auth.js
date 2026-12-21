"use strict";
(() => {
  // src/client/lb-auth.ts
  (function() {
    var KEY = "lb_sess", cfgP;
    function cfg() {
      return cfgP || (cfgP = fetch("/api/config").then(function(r) {
        return r.json();
      }).catch(function() {
        return {};
      }));
    }
    function load() {
      try {
        return JSON.parse(localStorage.getItem(KEY) || "null");
      } catch (e) {
        return null;
      }
    }
    function save(j) {
      if (j && j.access_token) localStorage.setItem(KEY, JSON.stringify({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1e3 - 6e4, email: j.user && j.user.email }));
      return !!(j && j.access_token);
    }
    function call(c, path, body) {
      return fetch(c.supabaseUrl + "/auth/v1/" + path, { method: "POST", headers: { apikey: String(c.anonKey), "content-type": "application/json" }, body: JSON.stringify(body) }).then(function(r) {
        return r.json().then(function(j) {
          return { ok: r.ok, status: r.status, j };
        });
      });
    }
    var A = window.LBAuth = {
      cfg,
      email: function() {
        var s = load();
        return s ? s.email : void 0;
      },
      token: function() {
        var st = load();
        if (!st) return Promise.resolve("");
        const s = st;
        if (Date.now() < s.expires_at) return Promise.resolve(s.access_token);
        return cfg().then(function(c) {
          return call(c, "token?grant_type=refresh_token", { refresh_token: s.refresh_token });
        }).then(function(x) {
          if (x.ok && save(x.j)) return x.j.access_token;
          localStorage.removeItem(KEY);
          return "";
        });
      },
      signIn: function(email, pw) {
        return cfg().then(function(c) {
          if (!c.supabaseUrl) return { error: "Sign-in is not available yet." };
          return call(c, "token?grant_type=password", { email, password: pw }).then(function(x) {
            if (save(x.j)) return {};
            var j = x.j || {}, why = String(j.error_code || j.msg || j.error_description || "").toLowerCase();
            if (why.indexOf("not_confirmed") >= 0 || why.indexOf("not confirmed") >= 0) {
              return call(c, "resend", { type: "signup", email }).then(function() {
                return { error: "Your email is not confirmed yet. We have sent the confirmation link again: open it, then sign in." };
              });
            }
            if (x.status === 429) return { error: "Too many tries. Wait a minute and try again." };
            return { error: "Wrong email or password." };
          });
        });
      },
      signUp: function(email, pw) {
        return cfg().then(function(c) {
          if (!c.supabaseUrl) return { error: "Sign-up is not available yet." };
          return call(c, "signup?redirect_to=" + encodeURIComponent(location.origin + "/account.html"), { email, password: pw }).then(function(x) {
            if (!x.ok) return { error: x.j && (x.j.msg || x.j.error_description) || "Could not create the account." };
            if (save(x.j)) return {};
            return { confirm: true };
          });
        });
      },
      reset: function(email) {
        return cfg().then(function(c) {
          return c.supabaseUrl ? call(c, "recover?redirect_to=" + encodeURIComponent(location.origin + "/account.html"), { email }) : null;
        });
      },
      // Opens an invite or password-reset link: the email link brings a one-time token in the address. Returns {type} or {error} or null.
      fromLink: function() {
        var q = new URLSearchParams((location.hash || "").replace(/^#/, ""));
        if (q.get("error_description")) {
          history.replaceState(null, "", location.pathname);
          return Promise.resolve({ error: 'This link has expired or was already used. Use "Forgot password?" to get a new one.' });
        }
        if (!q.get("access_token")) return Promise.resolve(null);
        var type = q.get("type") || "recovery", j = { access_token: q.get("access_token"), refresh_token: q.get("refresh_token"), expires_in: +q.get("expires_in") || 3600 };
        history.replaceState(null, "", location.pathname);
        return cfg().then(function(c) {
          return fetch(c.supabaseUrl + "/auth/v1/user", { headers: { apikey: String(c.anonKey), authorization: "Bearer " + j.access_token } });
        }).then(function(r) {
          return r.json();
        }).then(function(u) {
          j.user = u;
          save(j);
          return { type, email: u && u.email };
        }).catch(function() {
          return { error: "Could not open that link." };
        });
      },
      setPassword: function(pw) {
        return A.token().then(function(t) {
          return cfg().then(function(c) {
            return fetch(c.supabaseUrl + "/auth/v1/user", { method: "PUT", headers: { apikey: String(c.anonKey), authorization: "Bearer " + t, "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
          });
        }).then(function(r) {
          return r.json().then(function(j) {
            return r.ok ? {} : { error: j && (j.msg || j.error_description) || "Could not save the password." };
          });
        });
      },
      // Two-step login helpers (used by mfa.js): save a new session and call Supabase Auth with the current token.
      setSession: function(j) {
        return save(j);
      },
      gotrue: function(path, method, body) {
        return A.token().then(function(t) {
          return cfg().then(function(c) {
            var o = { method: method || "GET", headers: { apikey: String(c.anonKey), authorization: "Bearer " + t, "content-type": "application/json" } };
            if (body) o.body = JSON.stringify(body);
            return fetch(c.supabaseUrl + "/auth/v1/" + path, o).then(function(r) {
              return r.text().then(function(x) {
                var j = {};
                try {
                  j = x ? JSON.parse(x) : {};
                } catch (e) {
                }
                return { ok: r.ok, status: r.status, j };
              });
            }).catch(function() {
              return { ok: false, status: 0, j: {} };
            });
          });
        });
      },
      signOut: function() {
        localStorage.removeItem(KEY);
      },
      api: function(path, body) {
        return A.token().then(function(t) {
          var headers = { authorization: "Bearer " + t }, o = { headers };
          if (body) {
            o.method = "POST";
            headers["content-type"] = "application/json";
            o.body = JSON.stringify(body);
          }
          return fetch(path, o).then(function(r) {
            return r.json().then(function(j) {
              return { status: r.status, ok: r.ok, j };
            });
          }).catch(function() {
            return { status: 0, ok: false, j: { error: "offline" } };
          });
        });
      }
    };
  })();
})();
