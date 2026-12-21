"use strict";
(() => {
  // src/client/lib/dom.ts
  function q(sel, root) {
    return (root || document).querySelector(sel);
  }
  function need(sel, root) {
    const el = (root || document).querySelector(sel);
    if (!el) throw new Error("Missing element: " + sel);
    return el;
  }
  function qa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  // src/client/live.ts
  (function() {
    "use strict";
    const LB = window.LB;
    if (!LB) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const NS = "http://www.w3.org/2000/svg";
    const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
    const PEOPLE = [
      { tab: "Lose weight", lbl: "Veg, lose weight, ₹150 a day", p: { sex: "female", age: 32, height: 160, weight: 68, activity: "light", goal: "loss", diet: "veg", budget: 150, allergies: [], picks: [] } },
      { tab: "Build muscle", lbl: "Non-veg, build muscle, ₹250 a day", p: { sex: "male", age: 25, height: 175, weight: 72, activity: "moderate", goal: "muscle", diet: "nonveg", budget: 250, allergies: [], picks: [] } },
      { tab: "Vegan balance", lbl: "Vegan, stay balanced, no limit", p: { sex: "female", age: 28, height: 165, weight: 58, activity: "sedentary", goal: "maintain", diet: "vegan", budget: 0, allergies: [], picks: [] } }
    ];
    const COLS = ["#0E3B2E", "#C8A24A", "#B4552D"];
    const C = 2 * Math.PI * 24;
    const ringBox = q("#hring");
    if (ringBox) {
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 64 64");
      svg.setAttribute("width", "104");
      svg.setAttribute("height", "104");
      svg.setAttribute("aria-hidden", "true");
      const g = document.createElementNS(NS, "g");
      g.setAttribute("fill", "none");
      g.setAttribute("stroke-width", "8");
      g.setAttribute("transform", "rotate(-90 32 32)");
      const circles = COLS.map((c) => {
        const e = document.createElementNS(NS, "circle");
        e.setAttribute("cx", "32");
        e.setAttribute("cy", "32");
        e.setAttribute("r", "24");
        e.setAttribute("stroke", c);
        e.setAttribute("stroke-dasharray", "0 " + C);
        g.append(e);
        return e;
      });
      svg.append(g);
      ringBox.append(svg);
      let shownKcal = 0, rafId = 0;
      const countTo = (el, to) => {
        cancelAnimationFrame(rafId);
        if (reduce) {
          el.textContent = to.toLocaleString("en-IN");
          shownKcal = to;
          return;
        }
        const from = shownKcal, t0 = performance.now();
        (function step(t) {
          const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(from + (to - from) * e).toLocaleString("en-IN");
          if (k < 1) rafId = requestAnimationFrame(step);
          else shownKcal = to;
        })(t0);
      };
      const cache = {};
      const compute = (i) => {
        if (!cache[i]) {
          const p = PEOPLE[i].p;
          cache[i] = { t: LB.targets(p), day: LB.build(p, 1).days[0] };
        }
        return cache[i];
      };
      let cur = -1;
      const select = (i) => {
        cur = i;
        qa("#htabs button").forEach((b, k2) => b.setAttribute("aria-selected", String(k2 === i)));
        const { t, day } = compute(i);
        const k = [t.carbs * 4, t.protein * 4, t.fat * 9], tot = k[0] + k[1] + k[2];
        let off = 0;
        k.forEach((v, n) => {
          const len = Math.max(2, v / tot * C - 3);
          circles[n].setAttribute("stroke-dasharray", len.toFixed(1) + " " + (C - len).toFixed(1));
          circles[n].setAttribute("stroke-dashoffset", (-off).toFixed(1));
          off += v / tot * C;
        });
        countTo(need("#hkcal"), t.kcal);
        need("#hlbl").textContent = PEOPLE[i].lbl;
        const mac = need("#hmac");
        mac.replaceChildren();
        [["Carbs " + t.carbs + " g", 0], ["Protein " + t.protein + " g", 1], ["Fat " + t.fat + " g", 2]].forEach(([txt, n]) => {
          const s = document.createElement("span");
          const d = document.createElement("i");
          d.style.background = COLS[n];
          s.append(d, String(txt));
          mac.append(s);
        });
        const ul = need("#hmeals");
        ul.replaceChildren();
        day.meals.forEach((m) => {
          const li = document.createElement("li");
          const b = document.createElement("b");
          b.textContent = m.label;
          const sp = document.createElement("span");
          sp.textContent = m.items.map((it) => LB.short(it.name)).slice(0, 3).join(", ");
          li.append(b, sp);
          ul.append(li);
        });
        need("#hfoot").textContent = "Day cost about " + inr(day.totals.cost) + " · built live, not a template";
      };
      PEOPLE.forEach((pp, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        b.textContent = pp.tab;
        b.addEventListener("click", () => {
          stopAuto();
          select(i);
        });
        need("#htabs").append(b);
      });
      let timer = 0;
      const startAuto = () => {
        if (reduce || timer) return;
        timer = setInterval(() => {
          if (!document.hidden) select((cur + 1) % PEOPLE.length);
        }, 6e3);
      };
      const stopAuto = () => {
        if (timer) clearInterval(timer);
        timer = 0;
      };
      const card = need(".sample");
      card.addEventListener("mouseenter", stopAuto);
      card.addEventListener("mouseleave", startAuto);
      card.addEventListener("focusin", stopAuto);
      select(0);
      startAuto();
    }
    const WORDS = { en: ["budget", "food", "family", "goal"], ta: ["பட்ஜெட்", "உணவு", "குடும்பம்", "இலக்கு"] };
    const rot = q("#rot");
    let lang = "en", wi = 0;
    window.addEventListener("lb-lang", (e) => {
      lang = e.detail;
      wi = 0;
      if (rot) rot.textContent = WORDS[lang][0];
    });
    if (rot && !reduce) setInterval(() => {
      if (document.hidden) return;
      rot.classList.add("out");
      setTimeout(() => {
        wi = (wi + 1) % WORDS[lang].length;
        rot.textContent = WORDS[lang][wi];
        rot.classList.remove("out");
      }, 360);
    }, 2800);
    const targets = qa(".head, .card, .plan, .tile, .note, .builder, .fine, .band .wrap > div, .tcard");
    targets.forEach((el) => {
      el.classList.add("rv");
      const sib = Array.from(el.parentElement.children);
      const idx = sib.indexOf(el);
      if (idx > 0) el.style.setProperty("--d", Math.min(idx, 5) * 0.08 + "s");
    });
    if ("IntersectionObserver" in window && !reduce) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }), { threshold: 0.12 });
      targets.forEach((el) => io.observe(el));
    } else targets.forEach((el) => el.classList.add("in"));
    const pill = need("#pill");
    const onScroll = () => pill.classList.toggle("sc", window.scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const stbar = q("#stbar");
    if (stbar && "IntersectionObserver" in window) {
      const bar = stbar, hide = /* @__PURE__ */ new Set();
      const watch = new IntersectionObserver((es) => {
        es.forEach((e) => {
          e.isIntersecting ? hide.add(e.target.id) : hide.delete(e.target.id);
        });
        bar.classList.toggle("hide", hide.size > 0);
      }, { threshold: 0.05 });
      ["build", "plan-sec"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) watch.observe(el);
      });
      const hero = q(".hero2");
      if (hero) {
        new IntersectionObserver((es) => es.forEach((e) => bar.classList.toggle("early", e.isIntersecting)), { threshold: 0.5 }).observe(hero);
      }
    }
    const probe = (url) => fetch(url, { method: "HEAD" }).then((r) => r.ok && /video|image/.test(r.headers.get("content-type") || "")).catch(() => false);
    probe("media/hero-bg.webp").then((ok) => {
      if (ok) need(".hero2").style.setProperty("--hero-img", "url(media/hero-bg.webp)"), need(".hero2").classList.add("hasimg");
    });
  })();
  (function() {
    "use strict";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const countUp = (el, to, ms) => {
      const pre = el.dataset.pre || "";
      if (reduce) {
        el.textContent = pre + to.toLocaleString("en-IN");
        return;
      }
      const t0 = performance.now();
      (function step(t) {
        const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + Math.round(to * e).toLocaleString("en-IN");
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    };
    window.LBcountUp = countUp;
    if (!("IntersectionObserver" in window) || reduce) {
      qa("[data-count]").forEach((e) => {
        e.textContent = (e.dataset.pre || "") + e.dataset.count;
      });
      qa(".wb,.st1").forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add("in");
      qa("[data-count]", e.target).forEach((n) => countUp(n, +n.dataset.count, 1400));
    }), { threshold: 0.2 });
    qa(".st1,.statrow").forEach((e) => io.observe(e));
    const wbs = qa(".wb");
    const chk = () => wbs.forEach((w) => {
      if (!w.classList.contains("in") && w.getBoundingClientRect().top < innerHeight * 0.75) w.classList.add("in");
    });
    addEventListener("scroll", chk, { passive: true });
    chk();
    const tle = document.getElementById("tl");
    if (tle) {
      const tl = tle;
      const upd = () => {
        const r = tl.getBoundingClientRect(), h = innerHeight;
        const p = Math.max(0, Math.min(1, (h * 0.7 - r.top) / r.height));
        tl.style.setProperty("--p", p.toFixed(3));
      };
      addEventListener("scroll", upd, { passive: true });
      upd();
    }
  })();
  (function() {
    const fc = document.getElementById("fchips");
    if (!fc || !window.FOODS) return;
    const box = fc;
    const cols = ["#F2A33A", "#A8E0CC", "#E98A9A", "#7FB8E6", "#F6D58A", "#BFE3A0", "#F4B8A6", "#C9C2F0"];
    const groups = {};
    window.FOODS.forEach((f) => {
      const g = f.group.split(" & ")[0];
      (groups[g] = groups[g] || []).push(f);
    });
    Object.keys(groups).forEach((g, i) => groups[g].slice(0, 6).forEach((f) => {
      const s = document.createElement("span");
      s.textContent = f.name.replace(/\s*\(.*\)/, "");
      s.style.setProperty("--c", cols[i % cols.length]);
      box.append(s);
    }));
    const n = document.getElementById("fcount");
    if (n) {
      n.dataset.count = String(window.FOODS.length);
      n.textContent = String(window.FOODS.length);
    }
  })();
  qa(".gl[data-goal], .gl[data-health]").forEach((b) => b.addEventListener("click", () => {
    const q2 = new URLSearchParams();
    if (b.dataset.goal) q2.set("goal", b.dataset.goal);
    if (b.dataset.health) q2.set("health", b.dataset.health);
    location.href = "create-plan.html?" + q2.toString();
  }));
})();
