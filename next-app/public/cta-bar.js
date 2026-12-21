"use strict";
(() => {
  // src/client/cta-bar.ts
  (function() {
    "use strict";
    if (!matchMedia("(max-width:900px)").matches) {
    }
    var bar = document.createElement("div");
    bar.className = "ctabar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Create my plan");
    var a = document.createElement("a");
    a.href = "/create-plan";
    a.textContent = "Create my plan →";
    bar.appendChild(a);
    document.body.appendChild(bar);
    document.body.classList.add("hascta");
    var hero = document.querySelector(".hero2 .btn");
    function setShow(on) {
      bar.classList.toggle("on", on);
    }
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver(function(es) {
        setShow(!es[0].isIntersecting);
      }, { threshold: 0 }).observe(hero);
    } else {
      setShow(true);
    }
    var nav = document.getElementById("nav");
    if (nav && window.MutationObserver) {
      const nv = nav;
      new MutationObserver(function() {
        bar.classList.toggle("menu", nv.classList.contains("open"));
      }).observe(nv, { attributes: true, attributeFilter: ["class"] });
    }
  })();
})();
