"use strict";
(() => {
  // src/client/lib/dom.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error("Missing element: #" + id);
    return el;
  }

  // src/client/menu.ts
  (function() {
    var h = byId("hd"), b = byId("burger"), n = byId("nav");
    function f() {
      h.classList.toggle("sc", scrollY > 10);
    }
    addEventListener("scroll", f, { passive: true });
    f();
    b.addEventListener("click", function() {
      var o = n.classList.toggle("open");
      b.setAttribute("aria-expanded", String(o));
    });
    document.querySelectorAll(".faq details").forEach(function(d) {
      d.addEventListener("toggle", function() {
        if (d.open) document.querySelectorAll(".faq details").forEach(function(o) {
          if (o !== d) o.open = false;
        });
      });
    });
  })();
})();
