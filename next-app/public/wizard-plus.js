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

  // src/client/wizard-plus.ts
  function tenDigits(v) {
    let d = v.replace(/\D/g, "");
    if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
    else if (d.length > 10 && d.startsWith("0")) d = d.slice(1);
    else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
    return d.slice(0, 10);
  }
  (function() {
    "use strict";
    const wiz = document.getElementById("wiz");
    if (!wiz || !window.LB) return;
    const form = wiz;
    const KEY = "lb-draft";
    const radio = (n) => {
      const e = q("input[name=" + n + "]:checked");
      return e ? e.value : "";
    };
    const labels = ["About you", "Goal", "Health", "Foods", "Plan"];
    qa(".prog i", form).forEach((i, n) => i.setAttribute("data-l", labels[n] || ""));
    const rules = {
      name: (v) => v.trim().length >= 2,
      phone: (v) => /^[6-9]\d{9}$/.test(v),
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
      age: (v) => +v >= 18 && +v <= 90,
      height: (v) => +v >= 120 && +v <= 220,
      weight: (v) => +v >= 30 && +v <= 250
    };
    Object.keys(rules).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        if (id === "phone") el.value = tenDigits(el.value);
        el.classList.toggle("ok", rules[id](el.value));
      });
      el.addEventListener("blur", () => {
        const e = q(".err[data-for=" + id + "]");
        if (el.value && !rules[id](el.value) && e) {
          el.classList.add("bad");
        }
      });
    });
    const ids = ["name", "phone", "email", "age", "height", "weight"];
    const save = () => {
      try {
        const d = {};
        ids.forEach((i) => d[i] = document.getElementById(i).value);
        ["sex", "goal", "activity", "budget", "diet", "region"].forEach((n) => d[n] = radio(n));
        localStorage.setItem(KEY, JSON.stringify(d));
        clear.hidden = false;
      } catch (e) {
      }
    };
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "clearbtn";
    clear.textContent = "Clear my saved answers";
    clear.hidden = true;
    need(".nav2", form).after(clear);
    clear.addEventListener("click", () => {
      try {
        localStorage.removeItem(KEY);
      } catch (e) {
      }
      form.reset();
      qa("input.ok").forEach((i) => i.classList.remove("ok"));
      clear.hidden = true;
    });
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d) {
        const dd = d;
        ids.forEach((i) => {
          if (dd[i]) {
            const el = document.getElementById(i);
            el.value = dd[i];
            if (rules[i]) el.classList.toggle("ok", rules[i](dd[i]));
          }
        });
        ["sex", "goal", "activity", "budget", "diet", "region"].forEach((n) => {
          if (dd[n]) {
            const r = q("input[name=" + n + '][value="' + dd[n] + '"]');
            if (r) r.checked = true;
          }
        });
        clear.hidden = false;
      }
    } catch (e) {
    }
    form.addEventListener("input", () => {
      save();
    });
    form.addEventListener("change", () => {
      save();
    });
    form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") {
        e.preventDefault();
        need("#next").click();
      }
    });
  })();
})();
