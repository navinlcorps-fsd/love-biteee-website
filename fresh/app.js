(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const LB = window.LB;
  const PLANS = {
    starter: { name: 'Starter', price: 199, days: 1, review: false },
    personal: { name: 'Personal', price: 399, days: 7, review: false },
    plus: { name: 'Plus', price: 699, days: 14, review: true },
  };
  const ALLERGIES = ['Milk', 'Gluten', 'Nuts', 'Egg', 'Fish and shellfish', 'Soy', 'Sesame'];
  const HEALTH = ['Diabetes', 'Thyroid condition', 'PCOS or PCOD', 'Heart or blood pressure', 'Kidney condition', 'Pregnant or breastfeeding', 'Eating disorder history'];
  const GOAL_TXT = { loss: 'lose weight', maintain: 'maintain weight', gain: 'gain weight', muscle: 'build muscle' };

  // ---------- helpers ----------
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in (attrs || {})) {
      if (k === 'class') e.className = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    kids.flat().forEach(c => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  }
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const num = n => Math.round(n).toLocaleString('en-IN');

  // ---------- language ----------
  const TA = {
    nav_why: 'ஏன் நாங்கள்', nav_how: 'எப்படி', nav_plans: 'திட்டங்கள்', cta: 'என் திட்டத்தை உருவாக்கு', cta2: 'என் இலவச எண்களைப் பார்', seeplans: 'திட்டங்களைப் பார்',
    eyebrow: 'இந்திய உணவு மற்றும் ஊட்டச்சத்துத் திட்டங்கள்',
    h1: 'உங்கள் <em>தட்டுக்கும்</em> <em>பட்ஜெட்டுக்கும்</em> ஏற்ற உணவுத் திட்டம்.',
    lead: 'உங்கள் உடல் அளவுகள், இலக்கு, பட்ஜெட் மற்றும் உங்களுக்குப் பிடித்த உணவுகளைச் சொல்லுங்கள். வீட்டு இந்திய உணவில் ஒரு திட்டம் தயாரித்து PDF ஆக அனுப்புவோம்.',
    t1: 'விற்பனை அழைப்புகள் இல்லை', t2: 'தானியங்கி புதுப்பிப்பு இல்லை', t3: 'தேவைப்பட்டால் உணவியல் நிபுணர் மதிப்பாய்வு',
    why_h: 'மக்கள் டயட்டை விடுவதற்கான உண்மையான காரணங்களை வைத்து உருவாக்கப்பட்டது.',
    why_p: 'பெரும்பாலான டயட்கள் செலவு, அன்னிய உணவு, அதிக முயற்சி ஆகியவற்றால் தோல்வியடைகின்றன. நாங்கள் அதற்கு எதிராக வடிவமைத்தோம்.',
    w1h: 'உங்கள் பட்ஜெட்டுக்குள்', w1p: 'தினசரி உணவு பட்ஜெட்டை நிர்ணயியுங்கள். முட்டை, பருப்பு, சோயா, தயிர் போன்ற மலிவான புரதத்தை நம்புகிறோம்.',
    w2h: 'வீட்டு உணவு போல', w2p: 'இட்லி, தோசை, சிறுதானியம், சாம்பார், பொரியல். உங்களுக்கு எளிதான உணவுகளைத் தேர்ந்தெடுங்கள்; ஒரே தட்டலில் மாற்றுங்கள்.',
    w3h: 'பாதுகாப்பாக வடிவமைக்கப்பட்டது', w3p: 'உங்கள் எண்கள் கணக்கிடப்படுகின்றன, ஊகிக்கப்படுவதில்லை. உடல்நலப் பிரச்சினைகள் மற்றும் ஒவ்வாமைகள் உணவியல் நிபுணரிடம் அனுப்பப்படும்.',
    how_h: 'தொடங்குவது <i>எளிது.</i>', h1h: 'உங்களைப் பற்றி சொல்லுங்கள்', h1p: 'உடல், இலக்கு, பட்ஜெட், உணவு விருப்பங்கள்.',
    h2h: 'உங்கள் எண்களைப் பாருங்கள்', h2p: 'பணம் செலுத்தும் முன் உங்கள் இலக்குக்கான கலோரி மற்றும் புரதம்.', h3h: 'உங்கள் திட்டத்தைப் பெறுங்கள்', h3p: 'மாற்றுகளுடன் ஒரு PDF திட்டம் உங்கள் இன்பாக்ஸில்.',
    pl_h: 'உங்கள் திட்டத்தைத் தேர்ந்தெடுங்கள்.', pl_p: 'ஒரு திட்டத்திற்கு ஒரு முறை கட்டணம். புதுப்பிப்பு இல்லை.',
    medical: 'சர்க்கரை, தைராய்டு, PCOS, இதயம் அல்லது சிறுநீரகப் பிரச்சினை, கர்ப்பம் அல்லது உணவு ஒவ்வாமை: Plus தேர்ந்தெடுங்கள். திட்டம் அனுப்பும் முன் உணவியல் நிபுணர் மதிப்பாய்வு உண்டு.',
    b_h: 'உங்களைச் சுற்றி உருவாக்குவோம்.', b_p: 'நீங்கள் திட்டம் தேர்ந்தெடுக்கும் வரை உங்கள் பதில்கள் இந்த உலாவியிலேயே இருக்கும்.',
    s1: 'உங்களைப் பற்றி', s1s: 'உங்கள் தினசரி ஆற்றல் தேவையைக் கணக்கிட அடிப்படை விவரங்கள்.',
    s2: 'இலக்கு மற்றும் பட்ஜெட்', s2s: 'ஒரு இலக்கைத் தேர்ந்தெடுங்கள். பட்ஜெட் திட்டத்தை மலிவாக வைக்கும்.',
    s3: 'உணவு வகை மற்றும் உடல்நலம்', s3s: 'உங்களுக்கு ஏற்ற உணவுகளை மட்டுமே பரிந்துரைக்க.',
    s4: 'உங்களுக்குப் பிடித்த உணவுகள்', s4s: 'சாப்பிட எளிதானவற்றைத் தட்டுங்கள். அவற்றைச் சுற்றி உணவுகளை அமைப்போம்.',
    s5: 'உங்கள் எண்கள்', back: 'பின்', next: 'தொடர்க',
    nav_goals: 'இலக்குகள்', h1a: 'உங்களுக்கான உணவுத் திட்டம், உங்கள்', h1c: ' அடிப்படையில்.',
    b1: 'திட்டங்கள் தொடக்கம்', b2: 'பதில் சொல்ல, எண்களைப் பார்க்க', b3: 'நீண்ட திட்டம், மாற்றுகளுடன்', b4: 'இரண்டு மொழிகள்',
    g_h: 'நீங்கள் <i>எதைத் தேடுகிறீர்கள்?</i>', g_p: 'ஒன்றைத் தேர்ந்தெடுங்கள். கேள்வித்தாளை முன்பே நிரப்புவோம்.',
    tl1: 'எடை குறைக்க', tl2: 'தசை வளர்க்க', tl6: 'நன்றாகச் சாப்பிட', how_p: 'மூன்று படிகள், சுமார் இரண்டு நிமிடங்கள்.',
  };
  const EN = {};
  function applyLang(lang) {
    $$('[data-i18n]').forEach(e => { const k = e.dataset.i18n; if (!(k in EN)) EN[k] = e.textContent; e.textContent = lang === 'ta' && TA[k] ? TA[k] : EN[k]; });
    $$('[data-i18n-html]').forEach(e => { const k = e.dataset.i18nHtml; if (!(k in EN)) EN[k] = e.innerHTML; e.innerHTML = lang === 'ta' && TA[k] ? TA[k] : EN[k]; });
    document.documentElement.lang = lang;
    if ($('#l-en')) $('#l-en').setAttribute('aria-pressed', lang === 'en');
    if ($('#l-ta')) $('#l-ta').setAttribute('aria-pressed', lang === 'ta');
    state.lang = lang;
    try { localStorage.setItem('lb-lang', lang); } catch (e) { /* storage blocked */ }
    window.dispatchEvent(new CustomEvent('lb-lang', { detail: lang }));
  }

  // ---------- state ----------
  const state = { step: 1, lang: 'en', prefPlan: null, profile: null, assess: null, plan: null, planKey: null, picks: new Set(), tips: null, ai: false };

  // The questionnaire lives on create-plan.html. Elsewhere this file only drives the language switch.
  if (!document.getElementById('wiz')) {
    if ($('#l-en')) $('#l-en').addEventListener('click', () => applyLang('en'));
    if ($('#l-ta')) $('#l-ta').addEventListener('click', () => applyLang('ta'));
    try { /* English only for now */ } catch (e) { /* storage blocked */ }
    return;
  }

  // chips
  function chipGroup(id, items, warn) {
    const box = $(id);
    items.forEach(t => box.append(h('label', { class: 'chip' + (warn ? ' warn' : '') }, h('input', { type: 'checkbox', value: t, onchange: updateNudge }), h('span', {}, t))));
  }
  chipGroup('#allergies', ALLERGIES, true);
  chipGroup('#health', HEALTH, true);
  function checked(id) { return $$('input:checked', $(id)).map(i => i.value); }
  function updateNudge() {
    const health = checked('#health');
    const nudge = $('#nudge');
    nudge.hidden = !(checked('#allergies').length || health.length);
    nudge.textContent = health.includes('Eating disorder history')
      ? 'We do not provide plans for anyone with an eating-disorder history. Please speak to a doctor.'
      : 'Only the Plus plan (₹699) is available for health conditions or allergies. It includes a dietitian review before your plan is sent.';
  }
  $('#wiz').addEventListener('lb:restore-draft', e => {
    state.picks = new Set((e.detail.picks || []).map(Number).filter(id => LB.byId[id]));
    if (PLANS[e.detail.plan]) state.prefPlan = e.detail.plan;
    updateNudge();
  });
  $('#wiz').addEventListener('lb:read-draft', e => {
    e.detail.picks = [...state.picks];
    e.detail.plan = radio('plan') || state.prefPlan;
  });

  // ---------- profile ----------
  const val = id => $(id).value.trim();
  const radio = n => { const e = $('input[name=' + n + ']:checked'); return e ? e.value : ''; };
  function readProfile() {
    return {
      name: val('#name'), phone: val('#phone'), email: val('#email'),
      age: +val('#age'), sex: radio('sex'), height: +val('#height'), weight: +val('#weight'),
      goal: radio('goal'), activity: $('#activity').value, budget: +(radio('budget') || 0),
      diet: radio('diet'), allergies: checked('#allergies'), health: checked('#health'), picks: [...state.picks],
    };
  }

  // ---------- validation ----------
  function setErr(key, msg) {
    const el = $('.err[data-for=' + key + ']'); if (el) el.textContent = msg || '';
    const inputs = $('#' + key) ? [$('#' + key)] : $$('[name="' + key + '"]');
    if (el) { el.id = 'error-' + key; el.setAttribute('aria-live', 'polite'); }
    inputs.forEach(inp => {
      inp.classList.toggle('bad', !!msg);
      inp.setAttribute('aria-invalid', String(!!msg));
      if (el) inp.setAttribute('aria-describedby', el.id);
    });
    return !msg;
  }
  function validate(step) {
    let ok = true, first = null;
    const p = readProfile();
    const E = (key, msg) => { const r = setErr(key, msg); if (!r && !first) first = key; ok = r && ok; };
    if (step === 1) {
      E('goal', p.goal ? '' : 'Choose a goal');
      E('activity', p.activity ? '' : 'Choose your activity level');
    }
    if (step === 2) {
      E('age', p.age >= 18 && p.age <= 90 ? '' : 'Enter an age from 18 to 90');
      E('sex', p.sex ? '' : 'Choose one');
      E('height', p.height >= 120 && p.height <= 220 ? '' : 'Enter height in cm, 120 to 220');
      E('weight', p.weight >= 30 && p.weight <= 250 ? '' : 'Enter weight in kg, 30 to 250');
    }
    if (step === 3) E('diet', p.diet ? '' : 'Choose how you eat');
    if (step === 5) {
      E('name', p.name.length < 2 ? 'Enter your name' : '');
      E('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email) ? '' : 'Enter a valid email');
      E('phone', /^[6-9]\d{9}$/.test(p.phone) ? '' : 'Enter a 10-digit mobile number');
    }
    if (first) { const el = first === 'activity' ? $('.actv [role=radio]') : document.getElementById(first) || document.querySelector('[name=' + first + ']'); if (el) el.focus({ preventScroll: false }); }
    return ok;
  }

  // ---------- food picker ----------
  function renderPicker() {
    const p = readProfile();
    const ok = new Set(LB.allowed(p).map(f => f.id));
    const R = LB.ROLE_IDS;
    const groups = [
      ['Breakfast and carbs', [...R.bmain, ...R.grain, ...R.dgrain]],
      ['Protein', [...R.pplant, ...R.pnv, ...R.bprot, ...R.sprot]],
      ['Vegetables and fruit', [...R.veg, ...R.fruit]],
    ];
    const box = $('#picker'); box.replaceChildren();
    const keep = new Set([...state.picks].filter(id => ok.has(id))); state.picks = keep;
    groups.forEach(([title, ids]) => {
      const uniq = [...new Set(ids)].filter(id => ok.has(id));
      if (!uniq.length) return;
      const wrap = h('div', { class: 'chips' });
      uniq.forEach((id, i) => {
        const f = LB.byId[id];
        const inp = h('input', { type: 'checkbox', value: id, onchange: e => { e.target.checked ? state.picks.add(id) : state.picks.delete(id); pickCount(); } });
        inp.checked = state.picks.has(id);
        const chip = h('label', { class: 'chip', 'data-extra': i >= 10 ? '1' : null }, inp, h('span', {}, f.name.replace(/ \(.*\)/, '')));
        if (i >= 10) chip.hidden = true;
        wrap.append(chip);
      });
      const g = h('div', { class: 'grp' }, h('span', { class: 'lbl' }, title), wrap);
      if (uniq.length > 10) {
        const b = h('button', { type: 'button', class: 'more', onclick: () => { const hid = $$('[data-extra]', wrap)[0].hidden; $$('[data-extra]', wrap).forEach(c => c.hidden = !hid); b.textContent = hid ? 'Show fewer' : 'Show more'; } }, 'Show more');
        g.append(b);
      }
      box.append(g);
    });
    pickCount();
  }
  function pickCount() {
    const n = state.picks.size;
    $('#pickcount').textContent = n ? n + ' picked. We will use these first.' : 'Nothing picked yet. You can skip and we will choose for you.';
  }

  // ---------- results ----------
  function ringSVG(t, size) {
    const C = 2 * Math.PI * 24;
    const k = [t.carbs * 4, t.protein * 4, t.fat * 9], tot = k[0] + k[1] + k[2];
    const cols = ['#0E3B2E', '#C8A24A', '#B4552D'];
    let off = 0;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 64 64'); svg.setAttribute('width', size); svg.setAttribute('height', size); svg.setAttribute('aria-hidden', 'true');
    const g = document.createElementNS(NS, 'g'); g.setAttribute('fill', 'none'); g.setAttribute('stroke-width', '8'); g.setAttribute('transform', 'rotate(-90 32 32)');
    k.forEach((v, i) => {
      const len = Math.max(2, v / tot * C - 3);
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', 32); c.setAttribute('cy', 32); c.setAttribute('r', 24); c.setAttribute('stroke', cols[i]);
      c.setAttribute('stroke-dasharray', '0 ' + C.toFixed(1)); c.setAttribute('stroke-dashoffset', (-off).toFixed(1));
      requestAnimationFrame(() => requestAnimationFrame(() => c.setAttribute('stroke-dasharray', len.toFixed(1) + ' ' + (C - len).toFixed(1))));
      g.append(c); off += v / tot * C;
    });
    svg.append(g); return svg;
  }

  function renderResult() {
    const p = readProfile(); state.profile = p;
    const a = LB.assess(p); state.assess = a;
    if (a.blocked) {
      $('#result').replaceChildren(h('div', { class: 'banner stop', role: 'alert' }, a.reasons[0]));
      $('#pk').replaceChildren(); $('#presum').replaceChildren(); state.planKey = null;
      $('#pk').parentElement.hidden = true;
      $('#contact').hidden = true; $('.consent').hidden = true; $('#next').hidden = true;
      return;
    }
    $('#pk').parentElement.hidden = false;
    $('#contact').hidden = false; $('.consent').hidden = false;
    const t = LB.targets(p);
    const box = $('#result'); box.replaceChildren();
    const stat = h('div', { class: 'stat' },
      h('div', { class: 'ringbox' }, ringSVG(t, 132), h('div', { class: 'c' }, num(t.kcal), h('small', {}, 'kcal a day'))),
      h('div', { class: 'nums' },
        h('div', {}, h('b', {}, num(t.maintenance)), 'kcal to maintain'),
        h('div', {}, h('b', {}, t.protein + ' g'), 'protein'),
        h('div', {}, h('b', {}, t.carbs + ' g'), 'carbs'),
        h('div', {}, h('b', {}, t.fat + ' g'), 'fat'),
        h('div', {}, h('b', {}, t.bmi.toFixed(1)), 'BMI'),
        h('div', {}, h('b', {}, p.budget ? inr(p.budget) : 'Flexible'), 'daily food budget')));
    box.append(stat);
    if (a.blocked) {
      box.append(h('div', { class: 'banner stop' }, a.reasons[0]));
    } else if (a.tier === 'review') {
      box.append(h('div', { class: 'banner rev' }, h('b', {}, 'Dietitian review needed. '), 'Because of: ' + a.reasons.join(', ') + '. Choose Plus and a dietitian checks your plan before it is emailed to you.'));
    } else {
      box.append(h('div', { class: 'banner ok' }, h('b', {}, 'Good to go. '), 'Your answers need no special review, so your plan is checked automatically and emailed within minutes.'));
    }
    renderPackages();
  }

  function updateSum() {
    const box = $('#presum'); if (!box) return;
    const pl = PLANS[state.planKey]; if (!pl) { box.replaceChildren(); return; }
    box.replaceChildren(h('b', {}, 'Before you pay'),
      h('ul', {},
        h('li', {}, 'Free: your daily calorie and protein numbers, shown above.'),
        h('li', {}, 'Your plan: ' + pl.name + ', ' + inr(pl.price) + ', ' + pl.days + (pl.days > 1 ? ' days' : ' day') + ' of meals in household portions, with food swaps.'),
        h('li', {}, pl.review ? 'A dietitian reviews your plan before it is sent.' : 'No review needed for your answers. Your plan is checked automatically.'),
        h('li', {}, pl.review ? 'Delivery: PDF by email within 24 hours of payment.' : 'Delivery: PDF by email within minutes of payment.'),
        h('li', {}, 'One-time payment. No automatic renewal.'),
        h('li', {}, 'Prototype: payments run in test mode. No real money is taken yet.')));
  }
  function renderPackages() {
    const a = state.assess, box = $('#pk'); box.replaceChildren();
    const review = a.tier === 'review';
    if (a.blocked) { $('#next').hidden = true; return; }
    let sel = state.planKey;
    if (review) sel = 'plus';
    else if (!sel || !PLANS[sel]) sel = state.prefPlan || 'personal';
    state.planKey = sel;
    if (review) {
      // Health answers need a dietitian: show only Plus, say why, and show its price now (no surprise at payment)
      const was = PLANS[state.prefPlan] && !PLANS[state.prefPlan].review ? PLANS[state.prefPlan] : null;
      const pl = PLANS.plus;
      box.append(h('div', { class: 'whyplus', role: 'note' },
        h('b', {}, 'Only the Plus plan (' + inr(pl.price) + ') is available for you.'),
        h('p', {}, (was ? 'You picked ' + was.name + ' (' + inr(was.price) + '), but because of ' : 'Because of ') + a.reasons.join(', ') + ', a dietitian must check your plan before it is sent. Starter and Personal are automatic plans and cannot be used with health conditions or allergies.')));
      const inp = h('input', { type: 'radio', name: 'plan', value: 'plus', checked: true });
      inp.checked = true; state.planKey = 'plus';
      box.append(h('label', { class: 'opt' }, inp, h('div', {}, h('b', {}, pl.name), h('span', { class: 'pp' }, inr(pl.price)), h('small', {}, pl.days + '-day plan, reviewed by a dietitian, emailed as a PDF within 24 hours'))));
      updateSum();
      return;
    }
    Object.entries(PLANS).forEach(([k, pl]) => {
      const inp = h('input', { type: 'radio', name: 'plan', value: k, onchange: () => { state.planKey = k; updateSum(); } });
      inp.checked = sel === k;
      box.append(h('label', { class: 'opt' }, inp, h('div', {}, h('b', {}, pl.name), h('span', { class: 'pp' }, inr(pl.price)), h('small', {}, pl.days + '-day plan' + (pl.review ? ', dietitian review' : '')))));
    });
    updateSum();
  }

  // ---------- navigation ----------
  function show(step, quiet) {
    state.step = step;
    $$('.step').forEach(s => s.hidden = +s.dataset.step !== step);
    $$('.prog i').forEach((b, i) => b.classList.toggle('on', i < step));
    $('#stepno').textContent = 'Step ' + step + ' of 5';
    $('#back').hidden = step === 1;
    $('#next').hidden = false;
    $('#next').textContent = step === 5 ? 'Pay and get my plan' : step === 4 ? 'See my numbers' : 'Continue';
    if (step === 4) renderPicker();
    if (step === 5) renderResult();
    if (quiet) return;
    const top = $('#wiz').getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: 'smooth' });
  }
  $('#next').addEventListener('click', () => {
    if (state.step < 5) { if (validate(state.step)) show(state.step + 1); return; }
    if (!validate(5)) return;
    if (!$('#consent').checked) { const e = $('.err[data-for=consent]'); e.textContent = 'Please accept to continue'; return; }
    $('.err[data-for=consent]').textContent = '';
    openPay();
  });
  $('#back').addEventListener('click', () => show(state.step - 1));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => { state.prefPlan = a.dataset.pick; }));
  $$('#wiz input,#wiz select').forEach(i => i.addEventListener('input', () => { if (i.classList.contains('bad')) i.classList.remove('bad'); }));

  // ---------- payment (demo) ----------
  function openPay() {
    const pl = PLANS[state.planKey];
    $('#pay-plan').textContent = pl.name + ' plan, ' + pl.days + ' day' + (pl.days > 1 ? 's' : '') + (pl.review ? ', with dietitian review' : '');
    $('#pay-amt').textContent = inr(pl.price);
    $('#pay-mail').textContent = state.profile.email;
    $('#pay').hidden = false; $('#pay-ok').focus();
    const mode = k => { const t = !k ? 'demo' : /^rzp_test/.test(k) ? 'test' : 'live'; $('#pay-badge').hidden = t === 'live'; $('#pay-badge').textContent = t === 'demo' ? 'DEMO PAYMENT' : 'TEST MODE'; $('#pay-ok').textContent = t === 'demo' ? 'Continue (demo)' : 'Pay now'; $('#pay-note').textContent = t === 'demo' ? 'Demo mode: no payment is taken and nothing is sent.' : t === 'test' ? 'Test mode: no real money is taken. Use the test options in the payment window.' : 'Pay securely with UPI, card or netbanking. Your plan is sent to the email below.'; };
    mode('');
    state.ts = ''; $('#pay-ok').disabled = true;
    LBTurnstile.mount($('#pay-ts'), tok => { state.ts = tok; $('#pay-ok').disabled = (tok === null) || paying; }).then(t => { state.tsw = t; });
    fetch('/api/config').then(r => r.json()).then(c => mode(c.razorpayKeyId)).catch(() => {});
  }
  $('#pay-cancel').addEventListener('click', () => { $('#pay').hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#pay').hidden = true; });
  // delivery van drives across the button while the order is placed, then it reads "Order placed"
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function truck(btn) {
    const t0 = Date.now(), van = h('span', { class: 'van', 'aria-hidden': 'true' });
    van.innerHTML = '<svg viewBox="0 0 64 30"><rect x="14" y="4" width="30" height="17" rx="2" fill="#FAF5E9"/><path d="M44 9h9l7 7v5H44z" fill="#C8A24A"/><rect x="2" y="12" width="9" height="9" rx="1" fill="#F2A33A"/><circle cx="22" cy="23" r="4" fill="#12281F"/><circle cx="52" cy="23" r="4" fill="#12281F"/></svg>';
    btn.classList.add('driving'); btn.append(van);
    return {
      stop(ok) {
        const wait = reduceMotion ? 0 : Math.max(0, 1700 - (Date.now() - t0));
        return new Promise(res => setTimeout(() => {
          van.remove(); btn.classList.remove('driving');
          if (!ok || reduceMotion) return res();
          btn.classList.add('placed'); setTimeout(() => { btn.classList.remove('placed'); res(); }, 750);
        }, wait));
      }
    };
  }

  let paying = false;
  $('#pay-ok').addEventListener('click', () => {
    if (paying) return; paying = true; $('#pay-ok').disabled = true;
    const tk = truck($('#pay-ok'));
    const done = () => { paying = false; $('#pay-ok').disabled = false; };
    const go = () => { $('#pay').hidden = true; generate().finally(done); };
    const msgs = { slow_down: 'Too many tries. Please wait a few minutes.', needs_plus: 'Your health details need the Plus plan, which includes a dietitian review.', blocked: 'Plans are for adults only.', captcha: 'Please complete the check and try again.' };
    const fail = code => { done(); if (state.tsw) state.tsw.reset(); let e = $('#pay-err'); if (!e) { e = h('p', { id: 'pay-err', class: 'err', role: 'alert' }); $('#pay-ok').parentNode.before(e); } e.textContent = msgs[code] || 'Something went wrong. Nothing was charged. Please try again.'; };
    const p = state.profile;
    fetch('/api/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ profile: p, plan: state.planKey, consent: true, lang: state.lang, turnstile: state.ts }) })
      .then(r => r.json().then(j => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!ok) return tk.stop(false).then(() => fail(j.error));
        state.server = j.mode; state.orderId = j.orderId || '';
        return tk.stop(true).then(() => {
          if (j.mode !== 'live') return go();                     // offline or demo: no money moves
          const open = () => new window.Razorpay({ key: j.keyId, order_id: j.razorpayOrderId, amount: j.amount, currency: 'INR', name: 'Love biteee', prefill: { name: p.name, email: p.email, contact: '+91' + p.phone }, handler: go, modal: { ondismiss: done } }).open();
          if (window.Razorpay) return open();
          const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = open; s.onerror = () => fail(); document.head.append(s);
        });
      })
      .catch(() => tk.stop(true).then(go));                        // no API reachable (static preview): demo flow
  });

  // ---------- generation ----------
  function fallbackTips(p, t) {
    const tips = [
      'Weigh cooked foods on a kitchen scale for the first week. After that you will judge portions by eye.',
      'Spread protein across the day instead of eating it all at one meal. It is easier and often cheaper.',
      'If a food does not suit you, tap Swap on that item. Your calories stay close to the same.',
    ];
    if (p.budget) tips.push('Eggs, dal, curd, soya chunks and sprouts give the most protein per rupee.');
    return tips;
  }

  async function generate() {
    const sec = $('#plan-sec'), view = $('#planview');
    const p = state.profile, pl = PLANS[state.planKey];
    $('#build').hidden = true; sec.hidden = false;
    view.replaceChildren(h('h2', {}, 'Preparing your plan…'), h('p', { class: 'fine' }, 'Checking your numbers, foods and allergies.'), h('div', { class: 'skel' }, h('i'), h('i'), h('i'), h('i')));
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const t0 = Date.now();
    state.plan = LB.build(p, pl.days);
    state.tips = fallbackTips(p, state.plan.targets); state.ai = false;
    try {
      const payload = { lang: state.lang, goal: GOAL_TXT[p.goal], diet: p.diet, days: state.plan.days.map(d => d.meals.map(m => m.items.map(i => LB.short(i.name)))) };
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
      const r = await fetch('/api/plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal });
      clearTimeout(to);
      if (r.ok) {
        const j = await r.json();
        if (Array.isArray(j.days) && j.days.length === state.plan.days.length) {
          let good = true;
          j.days.forEach((names, di) => { if (!Array.isArray(names) || names.length !== state.plan.days[di].meals.length) good = false; });
          if (good) { j.days.forEach((names, di) => names.forEach((n, mi) => { if (typeof n === 'string' && n.trim()) state.plan.days[di].meals[mi].name = n.trim().slice(0, 80); })); state.ai = true; }
        }
        if (Array.isArray(j.tips) && j.tips.length) state.tips = j.tips.filter(x => typeof x === 'string').slice(0, 4).map(x => x.slice(0, 220));
      }
    } catch (e) { /* offline or no key: the rule-based plan is still complete */ }
    const wait = 1400 - (Date.now() - t0); if (wait > 0) await new Promise(r => setTimeout(r, wait));
    renderPlan();
  }

  async function savePdf(btn) {
    const p = state.profile, pl = PLANS[state.planKey], t = state.plan.targets; const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Preparing PDF…';
    try {
      const r = await fetch('/api/plan-pdf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: p.name, planName: pl.name, days: state.plan.days, targets: { kcal: t.kcal, protein: t.protein, carbs: t.carbs, fat: t.fat }, tips: state.tips }) });
      if (!r.ok) throw new Error('pdf ' + r.status);
      const url = URL.createObjectURL(await r.blob()); const a = document.createElement('a'); a.href = url; a.download = 'love-biteee-plan.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) { window.print(); }                           // offline or no API: fall back to the browser's print dialog
    btn.disabled = false; btn.textContent = label;
  }

  function renderPlan() {
    const view = $('#planview'), p = state.profile, pl = PLANS[state.planKey], plan = state.plan, t = plan.targets;
    const review = state.assess.tier === 'review';
    view.replaceChildren();
    const first = p.name.split(' ')[0];
    if (review) {                                             // never show an unreviewed draft: confirm and wait for the dietitian
      view.append(h('div', { class: 'confirm' },
        h('div', { class: 'tick', 'aria-hidden': 'true' }, '✓'),
        h('h2', {}, 'Thank you, ' + first + '. Your plan is with a dietitian.'),
        h('p', {}, 'Because of the health details you shared, a dietitian checks your ' + pl.days + '-day plan before it is sent. You will get the final PDF at ' + p.email + ' within 24 hours.'),
        h('ol', { class: 'next' }, h('li', {}, 'Payment received'), h('li', {}, 'A dietitian reviews your plan'), h('li', {}, 'The PDF arrives in your inbox')),
        state.orderId ? h('p', { class: 'fine' }, 'Reference ' + state.orderId.slice(0, 8).toUpperCase()) : null,
        h('div', { class: 'acts' }, h('a', { class: 'btn btn-p', href: 'index.html' }, 'Back to home'))));
      $('#plan-sec').scrollIntoView({ block: 'start' }); return;
    }
    view.append(h('div', { class: 'phead' },
      h('div', {}, h('div', { class: 'eyebrow', style: 'color:var(--gold-d)' }, pl.name + ' plan, ' + pl.days + ' day' + (pl.days > 1 ? 's' : '')), h('h2', {}, 'Your plan, ' + first + '.')),
      h('div', {}, h('span', { class: 'badge ' + (review ? 'a' : 'g') }, review ? 'With a dietitian for review' : 'Checked automatically'), state.ai ? h('span', { class: 'badge i' }, 'Dish names by AI') : null)));
    view.append(h('div', { class: 'banner ' + (review ? 'rev' : 'ok'), style: 'margin:0 0 6px' },
      state.server && state.server !== 'offline' ? 'We have emailed your plan as a PDF to ' + p.email + '. You can also save it below.' : 'Demo mode: nothing was emailed. You can save the plan below.'));
    const days = h('div', { class: 'days no-print', role: 'group', 'aria-label': 'Days' });
    const blocks = [];
    plan.days.forEach((d, di) => {
      const btn = h('button', { type: 'button', 'aria-pressed': di === 0 ? 'true' : 'false', onclick: () => selectDay(di) }, 'Day ' + (di + 1));
      days.append(btn);
      const blk = h('div', { class: 'dayblock' }); blk.hidden = di !== 0; blocks.push(blk);
      drawDay(blk, d, di);
    });
    function selectDay(di) { $$('button', days).forEach((b, i) => b.setAttribute('aria-pressed', i === di)); blocks.forEach((b, i) => b.hidden = i !== di); }
    if (plan.days.length > 1) view.append(days);
    blocks.forEach(b => view.append(b));
    view.append(h('div', { class: 'tips' }, h('h4', {}, 'Tips for you'), h('ul', {}, state.tips.map(x => h('li', {}, x)))));
    view.append(h('div', { class: 'acts' },
      h('button', { class: 'btn btn-p', type: 'button', onclick: e => savePdf(e.currentTarget) }, 'Save as PDF'),
      h('button', { class: 'linkbtn', type: 'button', onclick: () => location.reload() }, 'Start again')));
    view.append(h('p', { class: 'disc' }, 'Prototype. Food values and prices are indicative placeholders, so quantities and costs are estimates. General guidance, not medical advice. Weights are for cooked, ready-to-eat food.'));
    $('#plan-sec').scrollIntoView({ block: 'start' });
  }

  function drawDay(blk, d, di) {
    const p = state.profile, t = state.plan.targets, budget = p.budget;
    blk.replaceChildren();
    d.meals.forEach((m, mi) => {
      const kc = m.items.reduce((s, i) => s + i.kcal, 0);
      const card = h('div', { class: 'meal' },
        h('div', { class: 'mh' }, h('span', { class: 'lab' }, m.label), h('span', { class: 'k' }, num(kc) + ' kcal')),
        h('h4', {}, m.name));
      m.items.forEach((it, ii) => {
        const qty = it.pieces ? it.pieces + ' ' + it.pieceName + (it.pieces > 1 && it.pieceName !== 'bread slice' ? (it.pieceName === 'chapati' || it.pieceName === 'dosa' ? 's' : '') : '') + ' · ' + it.grams + ' g' : it.grams + ' g';
        const row = h('div', { class: 'it' }, h('span', {}, LB.short(it.name), h('span', { class: 'q' }, qty)),
          it.fixed ? null : h('button', { class: 'sw no-print', type: 'button', 'aria-label': 'Swap ' + it.name, onclick: () => { if (LB.swapItem(d, mi, ii, p, 1)) drawDay(blk, d, di); } }, 'Swap'));
        card.append(row);
      });
      blk.append(card);
    });
    const tt = d.totals;
    const within = budget && tt.cost <= budget;
    blk.append(h('div', { class: 'tot' },
      h('span', {}, h('b', {}, num(tt.kcal)), 'kcal'), h('span', {}, h('b', {}, tt.p + ' g'), 'protein'),
      h('span', {}, h('b', {}, '≈ ' + inr(tt.cost)), 'food cost' + (budget ? (within ? ', within your ' + inr(budget) : ', a little above your ' + inr(budget)) : '')),
      h('span', { style: 'margin-left:auto;font-size:12px;color:#BFD0C5' }, 'Target ' + num(t.kcal) + ' kcal, ' + t.protein + ' g protein')));
  }

  // ---------- program tiles pre-fill the questionnaire ----------
  $$('.tile, .gl, .mega a[data-goal], .mega a[data-health]').forEach(t => t.addEventListener('click', e => {
    const notes = [];
    if (t.dataset.goal) {
      const r = $('input[name=goal][value=' + t.dataset.goal + ']'); if (r) { r.checked = true; notes.push(($('.gt', t) || $('b', t) || t).textContent); }
    }
    if (t.dataset.health) {
      const c = $$('#health input').find(i => i.value === t.dataset.health); if (c) { c.checked = true; updateNudge(); notes.push(t.dataset.health + ', which needs the Plus plan with dietitian review'); }
    }
    const pn = $('#prenote'); pn.textContent = 'Pre-selected for you: ' + notes.join('; ') + '. You can change it in the questionnaire.'; pn.hidden = false;
    e.preventDefault(); show(1, true);
    $('#build').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // ---------- init ----------
  if ($('#l-en')) $('#l-en').addEventListener('click', () => applyLang('en'));
  if ($('#l-ta')) $('#l-ta').addEventListener('click', () => applyLang('ta'));
  try { /* English only for now */ } catch (e) { /* storage blocked */ }
  show(1, true);

  // ---------- links from program pages and the home page: ?goal= ?health= ?plan= ----------
  (function prefill() {
    const q = new URLSearchParams(location.search), notes = [];
    const g = q.get('goal'), hl = q.get('health'), pl = q.get('plan');
    if (g) { const r = $('input[name=goal][value="' + g + '"]'); if (r) { r.checked = true; const lab = r.closest('label'); notes.push(($('b', lab) || lab).textContent); } }
    if (hl) { const c = $$('#health input').find(i => i.value === hl); if (c) { c.checked = true; updateNudge(); notes.push(hl + ', which needs the Plus plan with dietitian review'); } }
    if (PLANS[pl]) state.prefPlan = pl;
    if (notes.length) { const pn = $('#prenote'); pn.textContent = 'Pre-selected for you: ' + notes.join('; ') + '. You can change it in the questionnaire.'; pn.hidden = false; }
  })();
})();
