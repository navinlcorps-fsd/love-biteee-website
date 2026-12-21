"use strict";
(() => {
  // src/client/lib/dom.ts
  function need(sel, root) {
    const el = (root || document).querySelector(sel);
    if (!el) throw new Error("Missing element: " + sel);
    return el;
  }

  // src/client/data-request.ts
  (function() {
    var form = document.getElementById("drform");
    if (!form) return;
    var f = form;
    var ts = document.createElement("div");
    ts.hidden = true;
    need("button[type=submit]", f).before(ts);
    var token = "", tsw = null;
    window.LBTurnstile && LBTurnstile.mount(ts, function(t) {
      token = t;
    }).then(function(w) {
      tsw = w;
    });
    var msg = document.createElement("p");
    msg.setAttribute("role", "status");
    msg.style.marginTop = "12px";
    f.append(msg);
    f.addEventListener("submit", function(e) {
      var _a;
      e.preventDefault();
      var g = function(n) {
        var el = f.elements.namedItem(n);
        return el ? el.value : "";
      };
      var body = { email: g("email"), kind: g("kind"), details: g("details"), website: g("website"), ok: !!((_a = f.elements.namedItem("ok")) == null ? void 0 : _a.checked), turnstile: token };
      if (!body.ok) {
        msg.textContent = "Please tick the box to confirm.";
        return;
      }
      var btn = f.querySelector("button[type=submit],button:not([type])");
      if (btn) btn.disabled = true;
      fetch("/api/privacy-request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(function(r) {
        return r.json().then(function(j) {
          return { ok: r.ok, j };
        });
      }).then(function(x) {
        msg.textContent = x.ok ? x.j.mode === "offline" ? "We could not store your request right now. Please try again later." : "Thanks. We have your request and will reply by email within 30 days." : "Could not send. Please check the email and try again.";
        if (x.ok) f.reset();
        if (tsw) tsw.reset();
      }).catch(function() {
        msg.textContent = "Could not send your request. Please check your connection and try again.";
      }).finally(function() {
        if (btn) btn.disabled = false;
      });
    });
  })();
})();
