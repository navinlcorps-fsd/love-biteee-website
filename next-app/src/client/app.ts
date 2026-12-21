// Browser script, ported from the old public/app.js. Behaviour unchanged.
import { need as $, q, qa as $$ } from './lib/dom';
import type { Day } from '../engine/engine';

type AppAttrs = Record<string, string | number | boolean | null | undefined | ((e: Event) => void)>;
type AppKid = Node | string | number | null | undefined | AppKid[];
type OrderReply = { mode?: string; orderId?: string; keyId?: string; razorpayOrderId?: string; amount?: number; error?: string };

(function () {
  'use strict';
  const LB = window.LB;
  type Profile = ReturnType<typeof readProfile>;
  type PlanKey = keyof typeof PLANS;
  const PLANS: Record<'plan', { name: string; price: number; days: number; review: boolean }> = {
    plan: { name: 'Love biteee plan', price: 911, days: 7, review: true },
  };
  let CHG = 99;   // price of a change after 7 days; both prices can be changed in the content editor
  fetch('/api/content').then(r => r.ok ? r.json() : null).then((c: { price: number; change_price: number } | null) => { if (c) { PLANS.plan.price = c.price; CHG = c.change_price; } }).catch(() => {});
  const ALLERGIES = ['Milk', 'Gluten', 'Nuts', 'Egg', 'Fish and shellfish', 'Soy', 'Sesame'];
  const HEALTH = ['Diabetes', 'Thyroid condition', 'PCOS or PCOD', 'Heart or blood pressure', 'Kidney condition', 'Pregnant or breastfeeding', 'Eating disorder history'];
  const GOAL_TXT: Record<string, string> = { loss: 'lose weight', maintain: 'maintain weight', gain: 'gain weight', muscle: 'build muscle' };

  // ---------- helpers ----------
  // Builds an element: 'class' sets className, on… adds a listener, true is an empty attribute, false and null are left out.
  function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs?: AppAttrs, ...kids: AppKid[]): HTMLElementTagNameMap[K] {
    const e = document.createElement(tag), a = attrs || {};
    for (const k in a) {
      const v = a[k];
      if (k === 'class') e.className = String(v);
      else if (typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : String(v));
    }
    const add = (c: AppKid): void => { if (Array.isArray(c)) c.forEach(add); else if (c != null) e.append(typeof c === 'object' ? c : document.createTextNode(String(c))); };
    kids.forEach(add);
    return e;
  }
  const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
  const num = (n: number) => Math.round(n).toLocaleString('en-IN');

  // ---------- language ----------
  const TA: Record<string, string> = {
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
  const EN: Record<string, string> = {};
  function applyLang(lang: string) {
    $$('[data-i18n]').forEach(e => { const k = e.dataset.i18n as string; if (!(k in EN)) EN[k] = e.textContent || ''; e.textContent = lang === 'ta' && TA[k] ? TA[k] : EN[k]; });
    $$('[data-i18n-html]').forEach(e => { const k = e.dataset.i18nHtml as string; if (!(k in EN)) EN[k] = e.innerHTML; e.innerHTML = lang === 'ta' && TA[k] ? TA[k] : EN[k]; });
    document.documentElement.lang = lang;
    $('#l-en').setAttribute('aria-pressed', String(lang === 'en'));
    $('#l-ta').setAttribute('aria-pressed', String(lang === 'ta'));
    state.lang = lang;
    try { localStorage.setItem('lb-lang', lang); } catch (e) { /* storage blocked */ }
    window.dispatchEvent(new CustomEvent('lb-lang', { detail: lang }));
  }

  // ---------- state ----------
  const state: {
    step: number; lang: string; prefPlan: string | null | undefined; profile: Profile | null; assess: ReturnType<typeof LB.assess> | null;
    plan: ReturnType<typeof LB.build> | null; planKey: PlanKey | null; picks: Set<number>; tips: string[] | null; ai: boolean;
    ts?: string | null; tsw?: TurnstileWidget; server?: string; orderId?: string;
  } = { step: 1, lang: 'en', prefPlan: null, profile: null, assess: null, plan: null, planKey: null, picks: new Set(), tips: null, ai: false };

  // The questionnaire lives on create-plan.html. Elsewhere this file only drives the language switch.
  if (!document.getElementById('wiz')) {
    $('#l-en').addEventListener('click', () => applyLang('en'));
    $('#l-ta').addEventListener('click', () => applyLang('ta'));
    // Tamil switch is hidden for now: always start in English.
    return;
  }

  // chips
  function chipGroup(id: string, items: string[], warn: boolean) {
    const box = $(id);
    items.forEach(t => box.append(h('label', { class: 'chip' + (warn ? ' warn' : '') }, h('input', { type: 'checkbox', value: t, onchange: updateNudge }), h('span', {}, t))));
  }
  chipGroup('#allergies', ALLERGIES, true);
  chipGroup('#health', HEALTH, true);
  function checked(id: string) { return $$<HTMLInputElement>('input:checked', $(id)).map(i => i.value); }
  function updateNudge() { $('#nudge').hidden = !(checked('#allergies').length || checked('#health').length); }

  // ---------- profile ----------
  const val = (id: string) => $<HTMLInputElement>(id).value.trim();
  const radio = (n: string) => { const e = q<HTMLInputElement>('input[name=' + n + ']:checked'); return e ? e.value : ''; };
  function readProfile() {
    return {
      name: val('#name'), phone: val('#phone'), email: val('#email'),
      age: +val('#age'), sex: radio('sex'), height: +val('#height'), weight: +val('#weight'),
      goal: radio('goal'), activity: radio('activity'), goalKg: +val('#goalkg') || 0, budget: +(radio('budget') || 0),
      diet: radio('diet'), region: radio('region'), allergies: checked('#allergies'), health: checked('#health'), picks: [...state.picks],
    };
  }

  // ---------- validation ----------
  function setErr(key: string, msg: string) {
    const el = q('.err[data-for=' + key + ']'); if (el) el.textContent = msg || '';
    const inp = q('#' + key); if (inp) inp.classList.toggle('bad', !!msg);
    return !msg;
  }
  // Normalise an Indian mobile number in the #phone field: strip spaces/brackets, a
  // leading +, a 91 country code (only when it makes the number too long) and a leading 0.
  function normPhone() {
    const el = q<HTMLInputElement>('#phone'); if (!el) return '';
    let v = el.value.replace(/[\s()-]/g, '').replace(/^\+/, '');
    if (v.length > 10 && v.startsWith('91')) v = v.slice(2);
    if (v.length === 11 && v.startsWith('0')) v = v.slice(1);
    el.value = v; return v;
  }
  function validate(step: number) {
    let ok = true;
    const p = readProfile();
    if (step === 1) {
      ok = setErr('age', p.age >= 18 && p.age <= 90 ? '' : 'Enter an age from 18 to 90') && ok;
      ok = setErr('sex', p.sex ? '' : 'Choose one') && ok;
      ok = setErr('height', p.height >= 120 && p.height <= 220 ? '' : 'Enter height in cm, 120 to 220') && ok;
      ok = setErr('weight', p.weight >= 30 && p.weight <= 250 ? '' : 'Enter weight in kg, 30 to 250') && ok;
    }
    if (step === 2) {
      ok = setErr('goal', p.goal ? '' : 'Choose a goal') && ok;
      if (['loss', 'gain', 'muscle'].includes(p.goal)) ok = setErr('goalkg', p.goalKg >= 1 && p.goalKg <= 60 ? '' : 'Enter a target from 1 to 60 kg') && ok;
      ok = setErr('activity', p.activity ? '' : 'Choose your activity level') && ok;
    }
    if (step === 3) { ok = setErr('diet', p.diet ? '' : 'Choose how you eat') && ok; ok = setErr('region', p.region ? '' : 'Choose the region closest to your home food') && ok; }
    // Contact details now live on the final step, after the free numbers are shown.
    if (step === 5) {
      ok = setErr('name', p.name.length < 2 ? 'Enter your name' : '') && ok;
      ok = setErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email) ? '' : 'Enter a valid email') && ok;
      ok = setErr('phone', /^[6-9]\d{9}$/.test(normPhone()) ? '' : 'Enter a 10-digit Indian mobile number') && ok;
    }
    if (!ok) {
      const bad = q<HTMLElement>('#wiz .bad');
      if (bad) { bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); bad.focus(); }
      else { const e = $$('#wiz .err').find(x => x.textContent); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    return ok;
  }

  // ---------- food picker ----------
  function renderPicker() {
    const p = readProfile();
    const ok = new Set(LB.allowed(p).map(f => f.id));
    const R = LB.ROLE_IDS;
    const groups: [string, number[]][] = [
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
        const inp = h('input', { type: 'checkbox', value: id, onchange: e => { (e.target as HTMLInputElement).checked ? state.picks.add(id) : state.picks.delete(id); pickCount(); } });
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
  function renderResult() {
    const p = readProfile(); state.profile = p;
    const a = LB.assess(p); state.assess = a;
    const box = $('#result'); box.replaceChildren();
    // The calorie, protein and fibre numbers are estimates, so they live in the dashboard after
    // checkout, not on this form. This step only confirms safety and lets the person choose the plan.
    if (a.blocked) {
      box.append(h('div', { class: 'banner stop' }, a.reasons[0]));
    } else if (a.tier === 'review') {
      box.append(h('div', { class: 'banner rev' }, h('b', {}, 'A doctor will review your plan. '), 'Because of: ' + a.reasons.join(', ') + '. A doctor reviews it before it is sent. This takes 24 to 48 hours.'));
    } else {
      box.append(h('div', { class: 'banner ok' }, h('b', {}, 'Good to go. '), 'Your plan is prepared and safety-checked automatically, and emailed to you within minutes. Your calorie, protein and other daily targets appear in your dashboard.'));
    }
    renderPackages();
  }

  function renderPackages() {
    const a = state.assess!, box = $('#pk'); box.replaceChildren();
    if (a.blocked) { $('#next').hidden = true; return; }
    state.planKey = 'plan';
    const pl = PLANS.plan, med = a.tier === 'review';
    const inp = h('input', { type: 'radio', name: 'plan', value: 'plan', checked: true }); inp.checked = true;
    const inc = ['A full 7-day menu built around your body, goal and the foods you eat',
      med ? 'Reviewed by a doctor before it is sent' : 'Prepared and checked automatically, sent in minutes',
      'Your own account to follow the plan and track your weight',
      'PDF of your menu to keep or print',
      'Free changes if you report a problem within 7 days'];
    box.append(h('label', { class: 'opt' }, inp, h('div', {}, h('b', {}, pl.name), h('span', { class: 'pp' }, inr(pl.price)), h('small', {}, 'Pay once, no subscription. Delivered in ' + (med ? '24 to 48 hours' : 'minutes') + '.'),
      h('ul', { class: 'inc' }, inc.map(x => h('li', {}, x))))));
    box.append(h('p', { class: 'fine' }, 'Not right? Report it within 7 days and we change it, free. After that, every change or new plan is ' + inr(CHG) + ', each time. We refund in full only if we cannot deliver your plan or you are charged twice.'));
  }

  // ---------- navigation ----------
  function show(step: number, quiet?: boolean) {
    state.step = step;
    $$('.step').forEach(s => s.hidden = +(s.dataset.step as string) !== step);
    $$('.prog i').forEach((b, i) => b.classList.toggle('on', i < step));
    $('#stepno').textContent = 'Step ' + step + ' of 5';
    $('#back').hidden = step === 1;
    $('#next').hidden = false;
    $('#next').textContent = step === 5 ? (state.assess && state.assess.tier === 'review' ? 'Pay and send to the doctor' : 'Pay and get my plan') : step === 4 ? 'See my numbers' : 'Continue';
    if (step === 4) renderPicker();
    if (step === 5) renderResult();
    if (quiet) return;
    const top = $('#wiz').getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: 'smooth' });
  }
  $('#next').addEventListener('click', () => {
    if (state.step < 5) { if (validate(state.step)) show(state.step + 1); return; }
    if (!validate(5)) return;
    if (!$<HTMLInputElement>('#consent').checked) { const e = $('.err[data-for=consent]'); e.textContent = 'Please accept to continue'; return; }
    $('.err[data-for=consent]').textContent = '';
    state.profile = readProfile();
    openPay();
  });
  $('#back').addEventListener('click', () => show(state.step - 1));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => { state.prefPlan = a.dataset.pick; }));
  // Goal amount: only ask "how much" for lose/gain/muscle, and word it for the chosen goal.
  function updateGoalAmount() {
    const goal = radio('goal'); const wrap = q('#goalkg-wrap'); const lab = q('#goalkg-lab'); if (!wrap) return;
    wrap.hidden = !['loss', 'gain', 'muscle'].includes(goal);
    if (lab) lab.textContent = goal === 'loss' ? 'How much weight would you like to lose? (kg)' : (goal === 'gain' || goal === 'muscle') ? 'How much weight would you like to gain? (kg)' : '';
  }
  $$('input[name=goal]').forEach(r => r.addEventListener('change', updateGoalAmount));
  updateGoalAmount();
  $$('#wiz input,#wiz select').forEach(i => i.addEventListener('input', () => { if (i.classList.contains('bad')) i.classList.remove('bad'); }));

  // ---------- payment (demo) ----------
  function openPay(): void {
    const pl = PLANS[state.planKey!];
    $('#pay-plan').textContent = pl.name + ', ' + pl.days + '-day menu';
    $('#pay-amt').textContent = inr(pl.price);
    $('#pay-mail').textContent = (window.LBAuth && LBAuth.email()) || state.profile!.email;
    $('#pay').hidden = false; $('#pay-ok').focus();
    const mode = (k: string | undefined) => { const t = !k ? 'demo' : /^rzp_test/.test(k) ? 'test' : 'live'; $('#pay-badge').hidden = t === 'live'; $('#pay-badge').textContent = t === 'demo' ? 'DEMO PAYMENT' : 'TEST MODE'; $('#pay-ok').textContent = t === 'demo' ? 'Continue (demo)' : 'Pay now'; $('#pay-note').textContent = t === 'demo' ? 'Demo mode: no payment is taken and nothing is sent.' : t === 'test' ? 'Test mode: no real money is taken. Use the test options in the payment window.' : 'Pay securely with UPI, card or netbanking. Your plan is sent to the email below.'; };
    mode('');
    state.ts = ''; $<HTMLButtonElement>('#pay-ok').disabled = true;
    LBTurnstile.mount($('#pay-ts'), tok => { state.ts = tok; $<HTMLButtonElement>('#pay-ok').disabled = (tok === null) || paying; }).then(t => { state.tsw = t; });
    fetch('/api/config').then(r => r.json()).then((c: AuthConfig) => mode(c.razorpayKeyId)).catch(() => {});
  }
  $('#pay-cancel').addEventListener('click', () => { $('#pay').hidden = true; $('#pay-auth').hidden = true; $('#pay-ok').hidden = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#pay').hidden = true; });
  // delivery van drives across the button while the order is placed, then it reads "Order placed"
  const reduceMotion = 'matchMedia' in window && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function truck(btn: HTMLElement) {
    const t0 = Date.now(), van = h('span', { class: 'van', 'aria-hidden': 'true' });
    van.innerHTML = '<svg viewBox="0 0 64 30"><rect x="14" y="4" width="30" height="17" rx="2" fill="#FAF5E9"/><path d="M44 9h9l7 7v5H44z" fill="#C8A24A"/><rect x="2" y="12" width="9" height="9" rx="1" fill="#F2A33A"/><circle cx="22" cy="23" r="4" fill="#12281F"/><circle cx="52" cy="23" r="4" fill="#12281F"/></svg>';
    btn.classList.add('driving'); btn.append(van);
    return {
      stop(ok: boolean) {
        const wait = reduceMotion ? 0 : Math.max(0, 1700 - (Date.now() - t0));
        return new Promise<void>(res => setTimeout(() => {
          van.remove(); btn.classList.remove('driving');
          if (!ok || reduceMotion) return res();
          btn.classList.add('placed'); setTimeout(() => { btn.classList.remove('placed'); res(); }, 750);
        }, wait));
      }
    };
  }

  let paying = false;
  // Plans are built inside a member account. Without a session (and with accounts configured) ask for sign-in first.
  function askAuth() {
    const box = $('#pay-auth'); box.hidden = false; $('#pay-ok').hidden = true;
    const em = $<HTMLInputElement>('#pa-em'); if (!em.value) em.value = state.profile!.email || '';
    $('#pa-go').onclick = async () => {
      const err = $('#pa-err'); err.textContent = ''; const e = em.value.trim(), p = $<HTMLInputElement>('#pa-pw').value, up = $<HTMLInputElement>('#pa-up').checked;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || p.length < 8) { err.textContent = 'Enter a valid email and a password of at least 8 characters.'; return; }
      $<HTMLButtonElement>('#pa-go').disabled = true;
      const r = await (up ? LBAuth.signUp(e, p) : LBAuth.signIn(e, p)); $<HTMLButtonElement>('#pa-go').disabled = false;
      if (r.error) { err.textContent = r.error; return; }
      if (r.confirm) { err.textContent = 'Check your email and tap the confirm link, then come back and press Sign in.'; $<HTMLInputElement>('#pa-up').checked = false; return; }
      box.hidden = true; $('#pay-ok').hidden = false; $('#pay-mail').textContent = e; $('#pay-ok').click();
    };
  }
  $('#pay-ok').addEventListener('click', () => {
    if (paying) return;
    LBAuth.cfg().then(c => (c.supabaseUrl ? LBAuth.token() : Promise.resolve('')).then(tok => {
      if (c.supabaseUrl && !tok) return askAuth();
      startPay(tok);
    }));
  });
  // Remember an order that was sent to Razorpay, so a dropped connection never leaves the customer guessing.
  const setPending = (id: string | undefined) => { try { localStorage.setItem('lb-pending', JSON.stringify({ id, t: Date.now() })); } catch (e) { /* storage blocked */ } };
  const clearPending = () => { try { localStorage.removeItem('lb-pending'); sessionStorage.removeItem('lb-idem'); } catch (e) { /* ignore */ } };
  // One key for one checkout. Pressing Pay again, a retry or a second tab sends the same key, so the server returns the same payment.
  const idemKey = () => { try { let k = sessionStorage.getItem('lb-idem'); if (!k) { k = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2)) + ''; if (k.length < 16) k = k.padEnd(16, '0'); sessionStorage.setItem('lb-idem', k); } return k; } catch (e) { return ''; } };
  function startPay(tok: string) {
    if (paying) return; paying = true; $<HTMLButtonElement>('#pay-ok').disabled = true;
    const tk = truck($('#pay-ok'));
    const done = () => { paying = false; $<HTMLButtonElement>('#pay-ok').disabled = false; };
    const go = () => { $('#pay').hidden = true; generate().finally(done); };
    const msgs: Record<string, string> = { network: 'Connection lost. Nothing was charged. Check your internet and try again.', busy: 'We are already setting up your payment. Wait a few seconds and press Pay again. You will not be charged twice.', has_plan: 'You already have a plan. Open your account to see it or ask for a change.', login: 'Please sign in to continue.', slow_down: 'Too many tries. Please wait a few minutes.', blocked: 'Plans are for adults only.', captcha: 'Please complete the check and try again.' };
    const fail = (code?: string) => { done(); if (state.tsw) state.tsw.reset(); let e = q('#pay-err'); if (!e) { e = h('p', { id: 'pay-err', class: 'err', role: 'alert' }); ($('#pay-ok').parentNode as Element).before(e); } e.textContent = (code && msgs[code]) || 'Something went wrong. Nothing was charged. Please try again.'; };
    const p = state.profile!;
    fetch('/api/order', { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify({ profile: p, plan: state.planKey, consent: true, lang: state.lang, turnstile: state.ts, idem: idemKey() }) })
      .then(r => r.json().then((j: OrderReply) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!ok) return tk.stop(false).then(() => fail(j.error));
        state.server = j.mode; state.orderId = j.orderId || '';
        return tk.stop(true).then(() => {
          if (j.mode !== 'live') return go();                     // offline or demo: no money moves
          const open = () => { setPending(j.orderId); new window.Razorpay({ key: j.keyId, order_id: j.razorpayOrderId, amount: j.amount, currency: 'INR', name: 'Love biteee', prefill: { name: p.name, email: (window.LBAuth && LBAuth.email()) || p.email, contact: '+91' + p.phone }, handler: () => { clearPending(); go(); }, modal: { ondismiss: () => { clearPending(); done(); } } }).open(); };
          if (window.Razorpay) return open();
          const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = () => open(); s.onerror = () => fail(undefined); document.head.append(s);
        });
      })
      .catch(e => { if (e instanceof TypeError) return tk.stop(false).then(() => fail('network')); return tk.stop(true).then(go); });   // lost connection: say so. Only a missing API (static preview) falls back to the demo flow
  }

  // ---------- generation ----------
  function fallbackTips(p: Profile) {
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
    const p = state.profile!, pl = PLANS[state.planKey!];
    $('#build').hidden = true; sec.hidden = false;
    view.replaceChildren(h('h2', {}, 'Preparing your plan…'), h('p', { class: 'fine' }, 'Checking your numbers, foods and allergies.'), h('div', { class: 'skel' }, h('i'), h('i'), h('i'), h('i')));
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const t0 = Date.now();
    const plan = state.plan = LB.build(p, pl.days);
    state.tips = fallbackTips(p); state.ai = false;
    try {
      const payload = { lang: state.lang, goal: GOAL_TXT[p.goal], diet: p.diet, days: plan.days.map(d => d.meals.map(m => m.items.map(i => LB.short(i.name)))) };
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
      const r = await fetch('/api/plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal });
      clearTimeout(to);
      if (r.ok) {
        const j: { days?: unknown; tips?: unknown } = await r.json();
        const jd = j.days;
        if (Array.isArray(jd) && jd.length === plan.days.length) {
          let good = true;
          jd.forEach((names: unknown, di) => { if (!Array.isArray(names) || names.length !== plan.days[di].meals.length) good = false; });
          if (good) { (jd as unknown[][]).forEach((names, di) => names.forEach((n, mi) => { if (typeof n === 'string' && n.trim()) plan.days[di].meals[mi].name = n.trim().slice(0, 80); })); state.ai = true; }
        }
        if (Array.isArray(j.tips) && j.tips.length) state.tips = (j.tips as unknown[]).filter((x): x is string => typeof x === 'string').slice(0, 4).map(x => x.slice(0, 220));
      }
    } catch (e) { /* offline or no key: the rule-based plan is still complete */ }
    const wait = 1400 - (Date.now() - t0); if (wait > 0) await new Promise(r => setTimeout(r, wait));
    renderPlan();
  }

  async function savePdf(btn: HTMLButtonElement) {
    const p = state.profile!, pl = PLANS[state.planKey!], plan = state.plan!, t = plan.targets; const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Preparing PDF…';
    try {
      const r = await fetch('/api/plan-pdf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: p.name, planName: pl.name, days: plan.days, targets: { kcal: t.kcal, protein: t.protein, carbs: t.carbs, fat: t.fat }, tips: state.tips }) });
      if (!r.ok) throw new Error('pdf ' + r.status);
      const url = URL.createObjectURL(await r.blob()); const a = document.createElement('a'); a.href = url; a.download = 'love-biteee-plan.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) { window.print(); }                           // offline or no API: fall back to the browser's print dialog
    btn.disabled = false; btn.textContent = label;
  }

  function renderPlan() {
    const view = $('#planview'), p = state.profile!, pl = PLANS[state.planKey!], plan = state.plan!;
    const med = state.assess!.tier === 'review', review: boolean = true;
    view.replaceChildren();
    const first = p.name.split(' ')[0];
    if (review) {                                             // nothing is shown or sent instantly: every plan is reviewed first
      view.append(h('div', { class: 'confirm' },
        h('div', { class: 'tick', 'aria-hidden': 'true' }, '\u2713'),
        h('h2', {}, med ? 'Thank you, ' + first + '. Your plan is with our doctor.' : 'Thank you, ' + first + '. We are preparing your plan.'),
        h('p', {}, (med ? 'Because of the health details you shared, a doctor reviews your plan before it is sent. This takes 24 to 48 hours.' : 'Your plan is prepared from your answers and checked against our safety rules, then emailed to you, usually within a few minutes. If a check needs a person, our team looks at it within 6 to 12 hours.') + ' We will email ' + p.email + ' when it is ready.'),
        h('ol', { class: 'next' }, h('li', {}, 'Payment received'), h('li', {}, med ? 'A doctor reviews your plan' : 'Your plan is prepared and checked'), h('li', {}, 'Your plan is sent to you')),
        h('p', { class: 'fine' }, 'Problem with your plan? Report it within 7 days and we change it, free.'),
        state.orderId ? h('p', { class: 'fine' }, 'Reference ' + state.orderId.slice(0, 8).toUpperCase()) : null,
        h('div', { class: 'acts' }, h('a', { class: 'btn btn-p', href: 'index.html' }, 'Back to home'))));
      try { localStorage.removeItem('lb-draft'); } catch (e) { /* storage blocked */ }   // paid: the saved answers are no longer needed
      $('#plan-sec').scrollIntoView({ block: 'start' }); return;
    }
    view.append(h('div', { class: 'phead' },
      h('div', {}, h('div', { class: 'eyebrow', style: 'color:var(--gold-d)' }, pl.name + ' plan, ' + pl.days + ' day' + (pl.days > 1 ? 's' : '')), h('h2', {}, 'Your plan, ' + first + '.')),
      h('div', {}, h('span', { class: 'badge ' + (review ? 'a' : 'g') }, review ? 'With a dietitian for review' : 'Checked automatically'), state.ai ? h('span', { class: 'badge i' }, 'Dish names by AI') : null)));
    view.append(h('div', { class: 'banner ' + (review ? 'rev' : 'ok'), style: 'margin:0 0 6px' },
      state.server && state.server !== 'offline' ? 'We have emailed your plan as a PDF to ' + p.email + '. You can also save it below.' : 'Demo mode: nothing was emailed. You can save the plan below.'));
    const days = h('div', { class: 'days no-print', role: 'group', 'aria-label': 'Days' });
    const blocks: HTMLElement[] = [];
    plan.days.forEach((d, di) => {
      const btn = h('button', { type: 'button', 'aria-pressed': di === 0 ? 'true' : 'false', onclick: () => selectDay(di) }, 'Day ' + (di + 1));
      days.append(btn);
      const blk = h('div', { class: 'dayblock' }); blk.hidden = di !== 0; blocks.push(blk);
      drawDay(blk, d, di);
    });
    function selectDay(di: number) { $$('button', days).forEach((b, i) => b.setAttribute('aria-pressed', String(i === di))); blocks.forEach((b, i) => b.hidden = i !== di); }
    if (plan.days.length > 1) view.append(days);
    blocks.forEach(b => view.append(b));
    view.append(h('div', { class: 'tips' }, h('h4', {}, 'Tips for you'), h('ul', {}, (state.tips || []).map(x => h('li', {}, x)))));
    view.append(h('div', { class: 'acts' },
      h('button', { class: 'btn btn-p', type: 'button', onclick: e => savePdf(e.currentTarget as HTMLButtonElement) }, 'Save as PDF'),
      h('button', { class: 'linkbtn', type: 'button', onclick: () => location.reload() }, 'Start again')));
    view.append(h('p', { class: 'disc' }, 'General guidance, not medical advice. Food values come from the ICMR-NIN IFCT 2017 where available and are estimates for prepared dishes; costs are indicative. Cooked foods are shown as cooked weight; meat and fish as raw weight.'));
    $('#plan-sec').scrollIntoView({ block: 'start' });
  }

  function drawDay(blk: HTMLElement, d: Day, di: number) {
    const p = state.profile!, t = state.plan!.targets, budget = p.budget;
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
    const notes: string[] = [];
    if (t.dataset.goal) {
      const r = q<HTMLInputElement>('input[name=goal][value=' + t.dataset.goal + ']'); if (r) { r.checked = true; notes.push((q('.gt', t) || q('b', t) || t).textContent || ''); }
    }
    if (t.dataset.health) {
      const c = $$<HTMLInputElement>('#health input').find(i => i.value === t.dataset.health); if (c) { c.checked = true; updateNudge(); notes.push(t.dataset.health + ', which a doctor reviews'); }
    }
    const pn = $('#prenote'); pn.textContent = 'Pre-selected for you: ' + notes.join('; ') + '. You can change it in the questionnaire.'; pn.hidden = false;
    e.preventDefault(); show(1, true);
    $('#build').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // ---------- init ----------
  $('#l-en').addEventListener('click', () => applyLang('en'));
  $('#l-ta').addEventListener('click', () => applyLang('ta'));
  // Tamil switch is hidden for now: always start in English.
  show(1, true);

  // ---------- already paid? Never show the payment steps again ----------
  (function alreadyHavePlan() {
    if (!window.LBAuth || !LBAuth.email()) return;
    LBAuth.api<{ orders?: { status: string; tier: string }[] }>('/api/my-plans').then(r => {
      const o = r.ok && r.j.orders && r.j.orders[0];
      if (!o) {                                                  // no confirmed plan: was a payment left unfinished?
        let pend: { id: string; t: number } | null = null; try { pend = JSON.parse(localStorage.getItem('lb-pending') || 'null'); } catch (e) { /* ignore */ }
        if (!pend || Date.now() - pend.t > 3 * 86400000) { clearPending(); return; }
        $('#build').before(h('div', { class: 'banner rev', role: 'status', style: 'margin:16px auto;max-width:720px' }, 'We could not confirm your last payment yet. If money was taken, your plan will show in your account within a few minutes, so please do not pay again. ', h('a', { href: 'account.html' }, 'Open my account')));
        return;
      }
      clearPending();
      const ready = ['approved', 'sent'].includes(o.status), med = o.tier === 'review';
      $('#build').hidden = true;
      const box = h('section', { class: 'wz' }, h('div', { class: 'wrap' }, h('div', { class: 'confirm' },
        h('div', { class: 'tick', 'aria-hidden': 'true' }, '\u2713'),
        h('h2', {}, ready ? 'Your plan is ready.' : med ? 'Your plan is with our doctor.' : 'Your plan is being prepared.'),
        h('p', {}, ready ? 'Open your account to see your 7-day menu and track your progress.' : (med ? 'A doctor is reviewing it. This takes 24 to 48 hours.' : 'It is being prepared and checked. This usually takes a few minutes. If a check needs a person, our team looks at it within 6 to 12 hours.') + ' We will email ' + LBAuth.email() + ' when it is ready.'),
        h('p', { class: 'fine' }, 'You have already paid, so there is nothing more to pay. If something is not right, report it from your account.'),
        h('div', { class: 'acts' }, h('a', { class: 'btn btn-p', href: 'account.html' }, 'Open my account')))));
      $('#build').before(box);
    }).catch(() => {});
  })();

  // ---------- links from program pages and the home page: ?goal= ?health= ?plan= ----------
  (function prefill() {
    const qs = new URLSearchParams(location.search), notes: string[] = [];
    const g = qs.get('goal'), hl = qs.get('health'), pl = qs.get('plan');
    if (g) { const r = q<HTMLInputElement>('input[name=goal][value="' + (window.CSS && CSS.escape ? CSS.escape(g) : g.replace(/[^a-z]/gi, '')) + '"]'); if (r) { r.checked = true; const lab = r.closest('label') as HTMLLabelElement; notes.push((q('b', lab) || lab).textContent || ''); } }
    if (hl) { const c = $$<HTMLInputElement>('#health input').find(i => i.value === hl); if (c) { c.checked = true; updateNudge(); notes.push(hl + ', which a doctor reviews'); } }
    if (pl && pl in PLANS) state.prefPlan = pl;
    if (notes.length) { const pn = $('#prenote'); pn.textContent = 'Pre-selected for you: ' + notes.join('; ') + '. You can change it in the questionnaire.'; pn.hidden = false; }
  })();
})();
