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

  // src/client/app.ts
  (function() {
    "use strict";
    const LB = window.LB;
    const PLANS = {
      plan: { name: "Love biteee plan", price: 911, days: 7, review: true }
    };
    let CHG = 99;
    fetch("/api/content").then((r) => r.ok ? r.json() : null).then((c) => {
      if (c) {
        PLANS.plan.price = c.price;
        CHG = c.change_price;
      }
    }).catch(() => {
    });
    const ALLERGIES = ["Milk", "Gluten", "Nuts", "Egg", "Fish and shellfish", "Soy", "Sesame"];
    const HEALTH = ["Diabetes", "Thyroid condition", "PCOS or PCOD", "Heart or blood pressure", "Kidney condition", "Pregnant or breastfeeding", "Eating disorder history"];
    const GOAL_TXT = { loss: "lose weight", maintain: "maintain weight", gain: "gain weight", muscle: "build muscle" };
    function h(tag, attrs, ...kids) {
      const e = document.createElement(tag), a = attrs || {};
      for (const k in a) {
        const v = a[k];
        if (k === "class") e.className = String(v);
        else if (typeof v === "function") e.addEventListener(k.slice(2), v);
        else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : String(v));
      }
      const add = (c) => {
        if (Array.isArray(c)) c.forEach(add);
        else if (c != null) e.append(typeof c === "object" ? c : document.createTextNode(String(c)));
      };
      kids.forEach(add);
      return e;
    }
    const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
    const num = (n) => Math.round(n).toLocaleString("en-IN");
    const TA = {
      nav_why: "ஏன் நாங்கள்",
      nav_how: "எப்படி",
      nav_plans: "திட்டங்கள்",
      cta: "என் திட்டத்தை உருவாக்கு",
      cta2: "என் இலவச எண்களைப் பார்",
      seeplans: "திட்டங்களைப் பார்",
      eyebrow: "இந்திய உணவு மற்றும் ஊட்டச்சத்துத் திட்டங்கள்",
      h1: "உங்கள் <em>தட்டுக்கும்</em> <em>பட்ஜெட்டுக்கும்</em> ஏற்ற உணவுத் திட்டம்.",
      lead: "உங்கள் உடல் அளவுகள், இலக்கு, பட்ஜெட் மற்றும் உங்களுக்குப் பிடித்த உணவுகளைச் சொல்லுங்கள். வீட்டு இந்திய உணவில் ஒரு திட்டம் தயாரித்து PDF ஆக அனுப்புவோம்.",
      t1: "விற்பனை அழைப்புகள் இல்லை",
      t2: "தானியங்கி புதுப்பிப்பு இல்லை",
      t3: "தேவைப்பட்டால் உணவியல் நிபுணர் மதிப்பாய்வு",
      why_h: "மக்கள் டயட்டை விடுவதற்கான உண்மையான காரணங்களை வைத்து உருவாக்கப்பட்டது.",
      why_p: "பெரும்பாலான டயட்கள் செலவு, அன்னிய உணவு, அதிக முயற்சி ஆகியவற்றால் தோல்வியடைகின்றன. நாங்கள் அதற்கு எதிராக வடிவமைத்தோம்.",
      w1h: "உங்கள் பட்ஜெட்டுக்குள்",
      w1p: "தினசரி உணவு பட்ஜெட்டை நிர்ணயியுங்கள். முட்டை, பருப்பு, சோயா, தயிர் போன்ற மலிவான புரதத்தை நம்புகிறோம்.",
      w2h: "வீட்டு உணவு போல",
      w2p: "இட்லி, தோசை, சிறுதானியம், சாம்பார், பொரியல். உங்களுக்கு எளிதான உணவுகளைத் தேர்ந்தெடுங்கள்; ஒரே தட்டலில் மாற்றுங்கள்.",
      w3h: "பாதுகாப்பாக வடிவமைக்கப்பட்டது",
      w3p: "உங்கள் எண்கள் கணக்கிடப்படுகின்றன, ஊகிக்கப்படுவதில்லை. உடல்நலப் பிரச்சினைகள் மற்றும் ஒவ்வாமைகள் உணவியல் நிபுணரிடம் அனுப்பப்படும்.",
      how_h: "தொடங்குவது <i>எளிது.</i>",
      h1h: "உங்களைப் பற்றி சொல்லுங்கள்",
      h1p: "உடல், இலக்கு, பட்ஜெட், உணவு விருப்பங்கள்.",
      h2h: "உங்கள் எண்களைப் பாருங்கள்",
      h2p: "பணம் செலுத்தும் முன் உங்கள் இலக்குக்கான கலோரி மற்றும் புரதம்.",
      h3h: "உங்கள் திட்டத்தைப் பெறுங்கள்",
      h3p: "மாற்றுகளுடன் ஒரு PDF திட்டம் உங்கள் இன்பாக்ஸில்.",
      pl_h: "உங்கள் திட்டத்தைத் தேர்ந்தெடுங்கள்.",
      pl_p: "ஒரு திட்டத்திற்கு ஒரு முறை கட்டணம். புதுப்பிப்பு இல்லை.",
      medical: "சர்க்கரை, தைராய்டு, PCOS, இதயம் அல்லது சிறுநீரகப் பிரச்சினை, கர்ப்பம் அல்லது உணவு ஒவ்வாமை: Plus தேர்ந்தெடுங்கள். திட்டம் அனுப்பும் முன் உணவியல் நிபுணர் மதிப்பாய்வு உண்டு.",
      b_h: "உங்களைச் சுற்றி உருவாக்குவோம்.",
      b_p: "நீங்கள் திட்டம் தேர்ந்தெடுக்கும் வரை உங்கள் பதில்கள் இந்த உலாவியிலேயே இருக்கும்.",
      s1: "உங்களைப் பற்றி",
      s1s: "உங்கள் தினசரி ஆற்றல் தேவையைக் கணக்கிட அடிப்படை விவரங்கள்.",
      s2: "இலக்கு மற்றும் பட்ஜெட்",
      s2s: "ஒரு இலக்கைத் தேர்ந்தெடுங்கள். பட்ஜெட் திட்டத்தை மலிவாக வைக்கும்.",
      s3: "உணவு வகை மற்றும் உடல்நலம்",
      s3s: "உங்களுக்கு ஏற்ற உணவுகளை மட்டுமே பரிந்துரைக்க.",
      s4: "உங்களுக்குப் பிடித்த உணவுகள்",
      s4s: "சாப்பிட எளிதானவற்றைத் தட்டுங்கள். அவற்றைச் சுற்றி உணவுகளை அமைப்போம்.",
      s5: "உங்கள் எண்கள்",
      back: "பின்",
      next: "தொடர்க",
      nav_goals: "இலக்குகள்",
      h1a: "உங்களுக்கான உணவுத் திட்டம், உங்கள்",
      h1c: " அடிப்படையில்.",
      b1: "திட்டங்கள் தொடக்கம்",
      b2: "பதில் சொல்ல, எண்களைப் பார்க்க",
      b3: "நீண்ட திட்டம், மாற்றுகளுடன்",
      b4: "இரண்டு மொழிகள்",
      g_h: "நீங்கள் <i>எதைத் தேடுகிறீர்கள்?</i>",
      g_p: "ஒன்றைத் தேர்ந்தெடுங்கள். கேள்வித்தாளை முன்பே நிரப்புவோம்.",
      tl1: "எடை குறைக்க",
      tl2: "தசை வளர்க்க",
      tl6: "நன்றாகச் சாப்பிட",
      how_p: "மூன்று படிகள், சுமார் இரண்டு நிமிடங்கள்."
    };
    const EN = {};
    function applyLang(lang) {
      qa("[data-i18n]").forEach((e) => {
        const k = e.dataset.i18n;
        if (!(k in EN)) EN[k] = e.textContent || "";
        e.textContent = lang === "ta" && TA[k] ? TA[k] : EN[k];
      });
      qa("[data-i18n-html]").forEach((e) => {
        const k = e.dataset.i18nHtml;
        if (!(k in EN)) EN[k] = e.innerHTML;
        e.innerHTML = lang === "ta" && TA[k] ? TA[k] : EN[k];
      });
      document.documentElement.lang = lang;
      need("#l-en").setAttribute("aria-pressed", String(lang === "en"));
      need("#l-ta").setAttribute("aria-pressed", String(lang === "ta"));
      state.lang = lang;
      try {
        localStorage.setItem("lb-lang", lang);
      } catch (e) {
      }
      window.dispatchEvent(new CustomEvent("lb-lang", { detail: lang }));
    }
    const state = { step: 1, lang: "en", prefPlan: null, profile: null, assess: null, plan: null, planKey: null, picks: /* @__PURE__ */ new Set(), tips: null, ai: false };
    if (!document.getElementById("wiz")) {
      need("#l-en").addEventListener("click", () => applyLang("en"));
      need("#l-ta").addEventListener("click", () => applyLang("ta"));
      return;
    }
    function chipGroup(id, items, warn) {
      const box = need(id);
      items.forEach((t) => box.append(h("label", { class: "chip" + (warn ? " warn" : "") }, h("input", { type: "checkbox", value: t, onchange: updateNudge }), h("span", {}, t))));
    }
    chipGroup("#allergies", ALLERGIES, true);
    chipGroup("#health", HEALTH, true);
    function checked(id) {
      return qa("input:checked", need(id)).map((i) => i.value);
    }
    function updateNudge() {
      need("#nudge").hidden = !(checked("#allergies").length || checked("#health").length);
    }
    const val = (id) => need(id).value.trim();
    const radio = (n) => {
      const e = q("input[name=" + n + "]:checked");
      return e ? e.value : "";
    };
    function readProfile() {
      return {
        name: val("#name"),
        phone: val("#phone"),
        email: val("#email"),
        age: +val("#age"),
        sex: radio("sex"),
        height: +val("#height"),
        weight: +val("#weight"),
        goal: radio("goal"),
        activity: radio("activity"),
        goalKg: +val("#goalkg") || 0,
        budget: +(radio("budget") || 0),
        diet: radio("diet"),
        region: radio("region"),
        allergies: checked("#allergies"),
        health: checked("#health"),
        picks: [...state.picks]
      };
    }
    function setErr(key, msg) {
      const el = q(".err[data-for=" + key + "]");
      if (el) el.textContent = msg || "";
      const inp = q("#" + key);
      if (inp) inp.classList.toggle("bad", !!msg);
      return !msg;
    }
    function normPhone() {
      const el = q("#phone");
      if (!el) return "";
      let v = el.value.replace(/[\s()-]/g, "").replace(/^\+/, "");
      if (v.length > 10 && v.startsWith("91")) v = v.slice(2);
      if (v.length === 11 && v.startsWith("0")) v = v.slice(1);
      el.value = v;
      return v;
    }
    function validate(step) {
      let ok = true;
      const p = readProfile();
      if (step === 1) {
        ok = setErr("age", p.age >= 18 && p.age <= 90 ? "" : "Enter an age from 18 to 90") && ok;
        ok = setErr("sex", p.sex ? "" : "Choose one") && ok;
        ok = setErr("height", p.height >= 120 && p.height <= 220 ? "" : "Enter height in cm, 120 to 220") && ok;
        ok = setErr("weight", p.weight >= 30 && p.weight <= 250 ? "" : "Enter weight in kg, 30 to 250") && ok;
      }
      if (step === 2) {
        ok = setErr("goal", p.goal ? "" : "Choose a goal") && ok;
        if (["loss", "gain", "muscle"].includes(p.goal)) ok = setErr("goalkg", p.goalKg >= 1 && p.goalKg <= 60 ? "" : "Enter a target from 1 to 60 kg") && ok;
        ok = setErr("activity", p.activity ? "" : "Choose your activity level") && ok;
      }
      if (step === 3) {
        ok = setErr("diet", p.diet ? "" : "Choose how you eat") && ok;
        ok = setErr("region", p.region ? "" : "Choose the region closest to your home food") && ok;
      }
      if (step === 5) {
        ok = setErr("name", p.name.length < 2 ? "Enter your name" : "") && ok;
        ok = setErr("email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email) ? "" : "Enter a valid email") && ok;
        ok = setErr("phone", /^[6-9]\d{9}$/.test(normPhone()) ? "" : "Enter a 10-digit Indian mobile number") && ok;
      }
      if (!ok) {
        const bad = q("#wiz .bad");
        if (bad) {
          bad.scrollIntoView({ block: "center", behavior: "smooth" });
          bad.focus();
        } else {
          const e = qa("#wiz .err").find((x) => x.textContent);
          if (e) e.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }
      return ok;
    }
    function renderPicker() {
      const p = readProfile();
      const ok = new Set(LB.allowed(p).map((f) => f.id));
      const R = LB.ROLE_IDS;
      const groups = [
        ["Breakfast and carbs", [...R.bmain, ...R.grain, ...R.dgrain]],
        ["Protein", [...R.pplant, ...R.pnv, ...R.bprot, ...R.sprot]],
        ["Vegetables and fruit", [...R.veg, ...R.fruit]]
      ];
      const box = need("#picker");
      box.replaceChildren();
      const keep = new Set([...state.picks].filter((id) => ok.has(id)));
      state.picks = keep;
      groups.forEach(([title, ids]) => {
        const uniq = [...new Set(ids)].filter((id) => ok.has(id));
        if (!uniq.length) return;
        const wrap = h("div", { class: "chips" });
        uniq.forEach((id, i) => {
          const f = LB.byId[id];
          const inp = h("input", { type: "checkbox", value: id, onchange: (e) => {
            e.target.checked ? state.picks.add(id) : state.picks.delete(id);
            pickCount();
          } });
          inp.checked = state.picks.has(id);
          const chip = h("label", { class: "chip", "data-extra": i >= 10 ? "1" : null }, inp, h("span", {}, f.name.replace(/ \(.*\)/, "")));
          if (i >= 10) chip.hidden = true;
          wrap.append(chip);
        });
        const g = h("div", { class: "grp" }, h("span", { class: "lbl" }, title), wrap);
        if (uniq.length > 10) {
          const b = h("button", { type: "button", class: "more", onclick: () => {
            const hid = qa("[data-extra]", wrap)[0].hidden;
            qa("[data-extra]", wrap).forEach((c) => c.hidden = !hid);
            b.textContent = hid ? "Show fewer" : "Show more";
          } }, "Show more");
          g.append(b);
        }
        box.append(g);
      });
      pickCount();
    }
    function pickCount() {
      const n = state.picks.size;
      need("#pickcount").textContent = n ? n + " picked. We will use these first." : "Nothing picked yet. You can skip and we will choose for you.";
    }
    function renderResult() {
      const p = readProfile();
      state.profile = p;
      const a = LB.assess(p);
      state.assess = a;
      const box = need("#result");
      box.replaceChildren();
      if (a.blocked) {
        box.append(h("div", { class: "banner stop" }, a.reasons[0]));
      } else if (a.tier === "review") {
        box.append(h("div", { class: "banner rev" }, h("b", {}, "A doctor will review your plan. "), "Because of: " + a.reasons.join(", ") + ". A doctor reviews it before it is sent. This takes 24 to 48 hours."));
      } else {
        box.append(h("div", { class: "banner ok" }, h("b", {}, "Good to go. "), "Your plan is prepared and safety-checked automatically, and emailed to you within minutes. Your calorie, protein and other daily targets appear in your dashboard."));
      }
      renderPackages();
    }
    function renderPackages() {
      const a = state.assess, box = need("#pk");
      box.replaceChildren();
      if (a.blocked) {
        need("#next").hidden = true;
        return;
      }
      state.planKey = "plan";
      const pl = PLANS.plan, med = a.tier === "review";
      const inp = h("input", { type: "radio", name: "plan", value: "plan", checked: true });
      inp.checked = true;
      const inc = [
        "A full 7-day menu built around your body, goal and the foods you eat",
        med ? "Reviewed by a doctor before it is sent" : "Prepared and checked automatically, sent in minutes",
        "Your own account to follow the plan and track your weight",
        "PDF of your menu to keep or print",
        "Free changes if you report a problem within 7 days"
      ];
      box.append(h("label", { class: "opt" }, inp, h(
        "div",
        {},
        h("b", {}, pl.name),
        h("span", { class: "pp" }, inr(pl.price)),
        h("small", {}, "Pay once, no subscription. Delivered in " + (med ? "24 to 48 hours" : "minutes") + "."),
        h("ul", { class: "inc" }, inc.map((x) => h("li", {}, x)))
      )));
      box.append(h("p", { class: "fine" }, "Not right? Report it within 7 days and we change it, free. After that, every change or new plan is " + inr(CHG) + ", each time. We refund in full only if we cannot deliver your plan or you are charged twice."));
    }
    function show(step, quiet) {
      state.step = step;
      qa(".step").forEach((s) => s.hidden = +s.dataset.step !== step);
      qa(".prog i").forEach((b, i) => b.classList.toggle("on", i < step));
      need("#stepno").textContent = "Step " + step + " of 5";
      need("#back").hidden = step === 1;
      need("#next").hidden = false;
      need("#next").textContent = step === 5 ? state.assess && state.assess.tier === "review" ? "Pay and send to the doctor" : "Pay and get my plan" : step === 4 ? "See my numbers" : "Continue";
      if (step === 4) renderPicker();
      if (step === 5) renderResult();
      if (quiet) return;
      const top = need("#wiz").getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }
    need("#next").addEventListener("click", () => {
      if (state.step < 5) {
        if (validate(state.step)) show(state.step + 1);
        return;
      }
      if (!validate(5)) return;
      if (!need("#consent").checked) {
        const e = need(".err[data-for=consent]");
        e.textContent = "Please accept to continue";
        return;
      }
      need(".err[data-for=consent]").textContent = "";
      state.profile = readProfile();
      openPay();
    });
    need("#back").addEventListener("click", () => show(state.step - 1));
    qa("[data-pick]").forEach((a) => a.addEventListener("click", () => {
      state.prefPlan = a.dataset.pick;
    }));
    function updateGoalAmount() {
      const goal = radio("goal");
      const wrap = q("#goalkg-wrap");
      const lab = q("#goalkg-lab");
      if (!wrap) return;
      wrap.hidden = !["loss", "gain", "muscle"].includes(goal);
      if (lab) lab.textContent = goal === "loss" ? "How much weight would you like to lose? (kg)" : goal === "gain" || goal === "muscle" ? "How much weight would you like to gain? (kg)" : "";
    }
    qa("input[name=goal]").forEach((r) => r.addEventListener("change", updateGoalAmount));
    updateGoalAmount();
    qa("#wiz input,#wiz select").forEach((i) => i.addEventListener("input", () => {
      if (i.classList.contains("bad")) i.classList.remove("bad");
    }));
    function openPay() {
      const pl = PLANS[state.planKey];
      need("#pay-plan").textContent = pl.name + ", " + pl.days + "-day menu";
      need("#pay-amt").textContent = inr(pl.price);
      need("#pay-mail").textContent = window.LBAuth && LBAuth.email() || state.profile.email;
      need("#pay").hidden = false;
      need("#pay-ok").focus();
      const mode = (k) => {
        const t = !k ? "demo" : /^rzp_test/.test(k) ? "test" : "live";
        need("#pay-badge").hidden = t === "live";
        need("#pay-badge").textContent = t === "demo" ? "DEMO PAYMENT" : "TEST MODE";
        need("#pay-ok").textContent = t === "demo" ? "Continue (demo)" : "Pay now";
        need("#pay-note").textContent = t === "demo" ? "Demo mode: no payment is taken and nothing is sent." : t === "test" ? "Test mode: no real money is taken. Use the test options in the payment window." : "Pay securely with UPI, card or netbanking. Your plan is sent to the email below.";
      };
      mode("");
      state.ts = "";
      need("#pay-ok").disabled = true;
      LBTurnstile.mount(need("#pay-ts"), (tok) => {
        state.ts = tok;
        need("#pay-ok").disabled = tok === null || paying;
      }).then((t) => {
        state.tsw = t;
      });
      fetch("/api/config").then((r) => r.json()).then((c) => mode(c.razorpayKeyId)).catch(() => {
      });
    }
    need("#pay-cancel").addEventListener("click", () => {
      need("#pay").hidden = true;
      need("#pay-auth").hidden = true;
      need("#pay-ok").hidden = false;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") need("#pay").hidden = true;
    });
    const reduceMotion = "matchMedia" in window && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function truck(btn) {
      const t0 = Date.now(), van = h("span", { class: "van", "aria-hidden": "true" });
      van.innerHTML = '<svg viewBox="0 0 64 30"><rect x="14" y="4" width="30" height="17" rx="2" fill="#FAF5E9"/><path d="M44 9h9l7 7v5H44z" fill="#C8A24A"/><rect x="2" y="12" width="9" height="9" rx="1" fill="#F2A33A"/><circle cx="22" cy="23" r="4" fill="#12281F"/><circle cx="52" cy="23" r="4" fill="#12281F"/></svg>';
      btn.classList.add("driving");
      btn.append(van);
      return {
        stop(ok) {
          const wait = reduceMotion ? 0 : Math.max(0, 1700 - (Date.now() - t0));
          return new Promise((res) => setTimeout(() => {
            van.remove();
            btn.classList.remove("driving");
            if (!ok || reduceMotion) return res();
            btn.classList.add("placed");
            setTimeout(() => {
              btn.classList.remove("placed");
              res();
            }, 750);
          }, wait));
        }
      };
    }
    let paying = false;
    function askAuth() {
      const box = need("#pay-auth");
      box.hidden = false;
      need("#pay-ok").hidden = true;
      const em = need("#pa-em");
      if (!em.value) em.value = state.profile.email || "";
      need("#pa-go").onclick = async () => {
        const err = need("#pa-err");
        err.textContent = "";
        const e = em.value.trim(), p = need("#pa-pw").value, up = need("#pa-up").checked;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || p.length < 8) {
          err.textContent = "Enter a valid email and a password of at least 8 characters.";
          return;
        }
        need("#pa-go").disabled = true;
        const r = await (up ? LBAuth.signUp(e, p) : LBAuth.signIn(e, p));
        need("#pa-go").disabled = false;
        if (r.error) {
          err.textContent = r.error;
          return;
        }
        if (r.confirm) {
          err.textContent = "Check your email and tap the confirm link, then come back and press Sign in.";
          need("#pa-up").checked = false;
          return;
        }
        box.hidden = true;
        need("#pay-ok").hidden = false;
        need("#pay-mail").textContent = e;
        need("#pay-ok").click();
      };
    }
    need("#pay-ok").addEventListener("click", () => {
      if (paying) return;
      LBAuth.cfg().then((c) => (c.supabaseUrl ? LBAuth.token() : Promise.resolve("")).then((tok) => {
        if (c.supabaseUrl && !tok) return askAuth();
        startPay(tok);
      }));
    });
    const setPending = (id) => {
      try {
        localStorage.setItem("lb-pending", JSON.stringify({ id, t: Date.now() }));
      } catch (e) {
      }
    };
    const clearPending = () => {
      try {
        localStorage.removeItem("lb-pending");
        sessionStorage.removeItem("lb-idem");
      } catch (e) {
      }
    };
    const idemKey = () => {
      try {
        let k = sessionStorage.getItem("lb-idem");
        if (!k) {
          k = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + "-" + Math.random().toString(36).slice(2)) + "";
          if (k.length < 16) k = k.padEnd(16, "0");
          sessionStorage.setItem("lb-idem", k);
        }
        return k;
      } catch (e) {
        return "";
      }
    };
    function startPay(tok) {
      if (paying) return;
      paying = true;
      need("#pay-ok").disabled = true;
      const tk = truck(need("#pay-ok"));
      const done = () => {
        paying = false;
        need("#pay-ok").disabled = false;
      };
      const go = () => {
        need("#pay").hidden = true;
        generate().finally(done);
      };
      const msgs = { network: "Connection lost. Nothing was charged. Check your internet and try again.", busy: "We are already setting up your payment. Wait a few seconds and press Pay again. You will not be charged twice.", has_plan: "You already have a plan. Open your account to see it or ask for a change.", login: "Please sign in to continue.", slow_down: "Too many tries. Please wait a few minutes.", blocked: "Plans are for adults only.", captcha: "Please complete the check and try again." };
      const fail = (code) => {
        done();
        if (state.tsw) state.tsw.reset();
        let e = q("#pay-err");
        if (!e) {
          e = h("p", { id: "pay-err", class: "err", role: "alert" });
          need("#pay-ok").parentNode.before(e);
        }
        e.textContent = code && msgs[code] || "Something went wrong. Nothing was charged. Please try again.";
      };
      const p = state.profile;
      fetch("/api/order", { method: "POST", headers: { "content-type": "application/json", ...tok ? { authorization: "Bearer " + tok } : {} }, body: JSON.stringify({ profile: p, plan: state.planKey, consent: true, lang: state.lang, turnstile: state.ts, idem: idemKey() }) }).then((r) => r.json().then((j) => ({ ok: r.ok, j }))).then(({ ok, j }) => {
        if (!ok) return tk.stop(false).then(() => fail(j.error));
        state.server = j.mode;
        state.orderId = j.orderId || "";
        return tk.stop(true).then(() => {
          if (j.mode !== "live") return go();
          const open = () => {
            setPending(j.orderId);
            new window.Razorpay({ key: j.keyId, order_id: j.razorpayOrderId, amount: j.amount, currency: "INR", name: "Love biteee", prefill: { name: p.name, email: window.LBAuth && LBAuth.email() || p.email, contact: "+91" + p.phone }, handler: () => {
              clearPending();
              go();
            }, modal: { ondismiss: () => {
              clearPending();
              done();
            } } }).open();
          };
          if (window.Razorpay) return open();
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.onload = () => open();
          s.onerror = () => fail(void 0);
          document.head.append(s);
        });
      }).catch((e) => {
        if (e instanceof TypeError) return tk.stop(false).then(() => fail("network"));
        return tk.stop(true).then(go);
      });
    }
    function fallbackTips(p) {
      const tips = [
        "Weigh cooked foods on a kitchen scale for the first week. After that you will judge portions by eye.",
        "Spread protein across the day instead of eating it all at one meal. It is easier and often cheaper.",
        "If a food does not suit you, tap Swap on that item. Your calories stay close to the same."
      ];
      if (p.budget) tips.push("Eggs, dal, curd, soya chunks and sprouts give the most protein per rupee.");
      return tips;
    }
    async function generate() {
      const sec = need("#plan-sec"), view = need("#planview");
      const p = state.profile, pl = PLANS[state.planKey];
      need("#build").hidden = true;
      sec.hidden = false;
      view.replaceChildren(h("h2", {}, "Preparing your plan…"), h("p", { class: "fine" }, "Checking your numbers, foods and allergies."), h("div", { class: "skel" }, h("i"), h("i"), h("i"), h("i")));
      sec.scrollIntoView({ behavior: "smooth", block: "start" });
      const t0 = Date.now();
      const plan = state.plan = LB.build(p, pl.days);
      state.tips = fallbackTips(p);
      state.ai = false;
      try {
        const payload = { lang: state.lang, goal: GOAL_TXT[p.goal], diet: p.diet, days: plan.days.map((d) => d.meals.map((m) => m.items.map((i) => LB.short(i.name)))) };
        const ctl = new AbortController();
        const to = setTimeout(() => ctl.abort(), 12e3);
        const r = await fetch("/api/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: ctl.signal });
        clearTimeout(to);
        if (r.ok) {
          const j = await r.json();
          const jd = j.days;
          if (Array.isArray(jd) && jd.length === plan.days.length) {
            let good = true;
            jd.forEach((names, di) => {
              if (!Array.isArray(names) || names.length !== plan.days[di].meals.length) good = false;
            });
            if (good) {
              jd.forEach((names, di) => names.forEach((n, mi) => {
                if (typeof n === "string" && n.trim()) plan.days[di].meals[mi].name = n.trim().slice(0, 80);
              }));
              state.ai = true;
            }
          }
          if (Array.isArray(j.tips) && j.tips.length) state.tips = j.tips.filter((x) => typeof x === "string").slice(0, 4).map((x) => x.slice(0, 220));
        }
      } catch (e) {
      }
      const wait = 1400 - (Date.now() - t0);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      renderPlan();
    }
    async function savePdf(btn) {
      const p = state.profile, pl = PLANS[state.planKey], plan = state.plan, t = plan.targets;
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Preparing PDF…";
      try {
        const r = await fetch("/api/plan-pdf", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: p.name, planName: pl.name, days: plan.days, targets: { kcal: t.kcal, protein: t.protein, carbs: t.carbs, fat: t.fat }, tips: state.tips }) });
        if (!r.ok) throw new Error("pdf " + r.status);
        const url = URL.createObjectURL(await r.blob());
        const a = document.createElement("a");
        a.href = url;
        a.download = "love-biteee-plan.pdf";
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5e3);
      } catch (e) {
        window.print();
      }
      btn.disabled = false;
      btn.textContent = label;
    }
    function renderPlan() {
      const view = need("#planview"), p = state.profile, pl = PLANS[state.planKey], plan = state.plan;
      const med = state.assess.tier === "review", review = true;
      view.replaceChildren();
      const first = p.name.split(" ")[0];
      if (review) {
        view.append(h(
          "div",
          { class: "confirm" },
          h("div", { class: "tick", "aria-hidden": "true" }, "✓"),
          h("h2", {}, med ? "Thank you, " + first + ". Your plan is with our doctor." : "Thank you, " + first + ". We are preparing your plan."),
          h("p", {}, (med ? "Because of the health details you shared, a doctor reviews your plan before it is sent. This takes 24 to 48 hours." : "Your plan is prepared from your answers and checked against our safety rules, then emailed to you, usually within a few minutes. If a check needs a person, our team looks at it within 6 to 12 hours.") + " We will email " + p.email + " when it is ready."),
          h("ol", { class: "next" }, h("li", {}, "Payment received"), h("li", {}, med ? "A doctor reviews your plan" : "Your plan is prepared and checked"), h("li", {}, "Your plan is sent to you")),
          h("p", { class: "fine" }, "Problem with your plan? Report it within 7 days and we change it, free."),
          state.orderId ? h("p", { class: "fine" }, "Reference " + state.orderId.slice(0, 8).toUpperCase()) : null,
          h("div", { class: "acts" }, h("a", { class: "btn btn-p", href: "index.html" }, "Back to home"))
        ));
        try {
          localStorage.removeItem("lb-draft");
        } catch (e) {
        }
        need("#plan-sec").scrollIntoView({ block: "start" });
        return;
      }
      view.append(h(
        "div",
        { class: "phead" },
        h("div", {}, h("div", { class: "eyebrow", style: "color:var(--gold-d)" }, pl.name + " plan, " + pl.days + " day" + (pl.days > 1 ? "s" : "")), h("h2", {}, "Your plan, " + first + ".")),
        h("div", {}, h("span", { class: "badge " + (review ? "a" : "g") }, review ? "With a dietitian for review" : "Checked automatically"), state.ai ? h("span", { class: "badge i" }, "Dish names by AI") : null)
      ));
      view.append(h(
        "div",
        { class: "banner " + (review ? "rev" : "ok"), style: "margin:0 0 6px" },
        state.server && state.server !== "offline" ? "We have emailed your plan as a PDF to " + p.email + ". You can also save it below." : "Demo mode: nothing was emailed. You can save the plan below."
      ));
      const days = h("div", { class: "days no-print", role: "group", "aria-label": "Days" });
      const blocks = [];
      plan.days.forEach((d, di) => {
        const btn = h("button", { type: "button", "aria-pressed": di === 0 ? "true" : "false", onclick: () => selectDay(di) }, "Day " + (di + 1));
        days.append(btn);
        const blk = h("div", { class: "dayblock" });
        blk.hidden = di !== 0;
        blocks.push(blk);
        drawDay(blk, d, di);
      });
      function selectDay(di) {
        qa("button", days).forEach((b, i) => b.setAttribute("aria-pressed", String(i === di)));
        blocks.forEach((b, i) => b.hidden = i !== di);
      }
      if (plan.days.length > 1) view.append(days);
      blocks.forEach((b) => view.append(b));
      view.append(h("div", { class: "tips" }, h("h4", {}, "Tips for you"), h("ul", {}, (state.tips || []).map((x) => h("li", {}, x)))));
      view.append(h(
        "div",
        { class: "acts" },
        h("button", { class: "btn btn-p", type: "button", onclick: (e) => savePdf(e.currentTarget) }, "Save as PDF"),
        h("button", { class: "linkbtn", type: "button", onclick: () => location.reload() }, "Start again")
      ));
      view.append(h("p", { class: "disc" }, "General guidance, not medical advice. Food values come from the ICMR-NIN IFCT 2017 where available and are estimates for prepared dishes; costs are indicative. Cooked foods are shown as cooked weight; meat and fish as raw weight."));
      need("#plan-sec").scrollIntoView({ block: "start" });
    }
    function drawDay(blk, d, di) {
      const p = state.profile, t = state.plan.targets, budget = p.budget;
      blk.replaceChildren();
      d.meals.forEach((m, mi) => {
        const kc = m.items.reduce((s, i) => s + i.kcal, 0);
        const card = h(
          "div",
          { class: "meal" },
          h("div", { class: "mh" }, h("span", { class: "lab" }, m.label), h("span", { class: "k" }, num(kc) + " kcal")),
          h("h4", {}, m.name)
        );
        m.items.forEach((it, ii) => {
          const qty = it.pieces ? it.pieces + " " + it.pieceName + (it.pieces > 1 && it.pieceName !== "bread slice" ? it.pieceName === "chapati" || it.pieceName === "dosa" ? "s" : "" : "") + " · " + it.grams + " g" : it.grams + " g";
          const row = h(
            "div",
            { class: "it" },
            h("span", {}, LB.short(it.name), h("span", { class: "q" }, qty)),
            it.fixed ? null : h("button", { class: "sw no-print", type: "button", "aria-label": "Swap " + it.name, onclick: () => {
              if (LB.swapItem(d, mi, ii, p, 1)) drawDay(blk, d, di);
            } }, "Swap")
          );
          card.append(row);
        });
        blk.append(card);
      });
      const tt = d.totals;
      const within = budget && tt.cost <= budget;
      blk.append(h(
        "div",
        { class: "tot" },
        h("span", {}, h("b", {}, num(tt.kcal)), "kcal"),
        h("span", {}, h("b", {}, tt.p + " g"), "protein"),
        h("span", {}, h("b", {}, "≈ " + inr(tt.cost)), "food cost" + (budget ? within ? ", within your " + inr(budget) : ", a little above your " + inr(budget) : "")),
        h("span", { style: "margin-left:auto;font-size:12px;color:#BFD0C5" }, "Target " + num(t.kcal) + " kcal, " + t.protein + " g protein")
      ));
    }
    qa(".tile, .gl, .mega a[data-goal], .mega a[data-health]").forEach((t) => t.addEventListener("click", (e) => {
      const notes = [];
      if (t.dataset.goal) {
        const r = q("input[name=goal][value=" + t.dataset.goal + "]");
        if (r) {
          r.checked = true;
          notes.push((q(".gt", t) || q("b", t) || t).textContent || "");
        }
      }
      if (t.dataset.health) {
        const c = qa("#health input").find((i) => i.value === t.dataset.health);
        if (c) {
          c.checked = true;
          updateNudge();
          notes.push(t.dataset.health + ", which a doctor reviews");
        }
      }
      const pn = need("#prenote");
      pn.textContent = "Pre-selected for you: " + notes.join("; ") + ". You can change it in the questionnaire.";
      pn.hidden = false;
      e.preventDefault();
      show(1, true);
      need("#build").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    need("#l-en").addEventListener("click", () => applyLang("en"));
    need("#l-ta").addEventListener("click", () => applyLang("ta"));
    show(1, true);
    (function alreadyHavePlan() {
      if (!window.LBAuth || !LBAuth.email()) return;
      LBAuth.api("/api/my-plans").then((r) => {
        const o = r.ok && r.j.orders && r.j.orders[0];
        if (!o) {
          let pend = null;
          try {
            pend = JSON.parse(localStorage.getItem("lb-pending") || "null");
          } catch (e) {
          }
          if (!pend || Date.now() - pend.t > 3 * 864e5) {
            clearPending();
            return;
          }
          need("#build").before(h("div", { class: "banner rev", role: "status", style: "margin:16px auto;max-width:720px" }, "We could not confirm your last payment yet. If money was taken, your plan will show in your account within a few minutes, so please do not pay again. ", h("a", { href: "account.html" }, "Open my account")));
          return;
        }
        clearPending();
        const ready = ["approved", "sent"].includes(o.status), med = o.tier === "review";
        need("#build").hidden = true;
        const box = h("section", { class: "wz" }, h("div", { class: "wrap" }, h(
          "div",
          { class: "confirm" },
          h("div", { class: "tick", "aria-hidden": "true" }, "✓"),
          h("h2", {}, ready ? "Your plan is ready." : med ? "Your plan is with our doctor." : "Your plan is being prepared."),
          h("p", {}, ready ? "Open your account to see your 7-day menu and track your progress." : (med ? "A doctor is reviewing it. This takes 24 to 48 hours." : "It is being prepared and checked. This usually takes a few minutes. If a check needs a person, our team looks at it within 6 to 12 hours.") + " We will email " + LBAuth.email() + " when it is ready."),
          h("p", { class: "fine" }, "You have already paid, so there is nothing more to pay. If something is not right, report it from your account."),
          h("div", { class: "acts" }, h("a", { class: "btn btn-p", href: "account.html" }, "Open my account"))
        )));
        need("#build").before(box);
      }).catch(() => {
      });
    })();
    (function prefill() {
      const qs = new URLSearchParams(location.search), notes = [];
      const g = qs.get("goal"), hl = qs.get("health"), pl = qs.get("plan");
      if (g) {
        const r = q('input[name=goal][value="' + (window.CSS && CSS.escape ? CSS.escape(g) : g.replace(/[^a-z]/gi, "")) + '"]');
        if (r) {
          r.checked = true;
          const lab = r.closest("label");
          notes.push((q("b", lab) || lab).textContent || "");
        }
      }
      if (hl) {
        const c = qa("#health input").find((i) => i.value === hl);
        if (c) {
          c.checked = true;
          updateNudge();
          notes.push(hl + ", which a doctor reviews");
        }
      }
      if (pl && pl in PLANS) state.prefPlan = pl;
      if (notes.length) {
        const pn = need("#prenote");
        pn.textContent = "Pre-selected for you: " + notes.join("; ") + ". You can change it in the questionnaire.";
        pn.hidden = false;
      }
    })();
  })();
})();
