"use strict";
(() => {
  // src/client/lib/dom.ts
  function qa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  // src/client/pages.ts
  (function() {
    "use strict";
    const pe = document.getElementById("pill");
    if (pe) {
      const pill = pe;
      const f = () => pill.classList.toggle("sc", scrollY > 40);
      addEventListener("scroll", f, { passive: true });
      f();
    }
    qa("details").forEach((d) => d.addEventListener("toggle", () => {
      if (d.open) qa("details").forEach((o) => {
        if (o !== d) o.open = false;
      });
    }));
    const links = qa(".fs"), secs = qa(".fsec");
    if (links.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id));
        }
      }), { rootMargin: "-30% 0px -60% 0px" });
      secs.forEach((s) => io.observe(s));
    }
  })();
  (function() {
    const tle = document.getElementById("tl");
    if (tle) {
      const tl = tle;
      const upd = () => {
        const r = tl.getBoundingClientRect();
        tl.style.setProperty("--p", Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / r.height)).toFixed(3));
      };
      addEventListener("scroll", upd, { passive: true });
      upd();
    }
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }), { threshold: 0.2 });
      qa(".st1").forEach((e) => io.observe(e));
    } else qa(".st1").forEach((e) => e.classList.add("in"));
  })();
})();
