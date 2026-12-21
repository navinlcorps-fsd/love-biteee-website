"use strict";
(() => {
  // src/client/site.ts
  (function() {
    var h = document.getElementById("hd"), b = document.getElementById("burger"), n = document.getElementById("nav");
    if (h) {
      const hd = h;
      var f = function() {
        hd.classList.toggle("sc", scrollY > 10);
      };
      addEventListener("scroll", f, { passive: true });
      f();
    }
    if (b && n) {
      const bt = b, nv = n;
      bt.addEventListener("click", function() {
        var o = nv.classList.toggle("open");
        bt.setAttribute("aria-expanded", String(o));
      });
    }
    var ds = [].slice.call(document.querySelectorAll(".faq details,.faqwrap details,.art details"));
    ds.forEach(function(d) {
      d.addEventListener("toggle", function() {
        if (d.open) ds.forEach(function(o) {
          if (o !== d && o.parentNode === d.parentNode) o.open = false;
        });
      });
    });
  })();
})();
