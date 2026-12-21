(function () {
  'use strict';
  var A = window.LBAuth; if (!A) return;
  if (!A.require('app.html')) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SUPPORT_EMAIL = '';                                   // TODO: client to supply the real support address
  var U = A.session().user, first = (U.name || U.email).split(' ')[0];
  var PL = { starter: ['Starter', 1], personal: ['Personal', 7], plus: ['Plus', 14] };
  var IMG = { breakfast: 'media/st1.webp', lunch: 'media/st2.webp', snack: 'media/st3.webp', dinner: 'media/st4.webp' };
  var TIME = { breakfast: [7.5, '7:30 AM'], lunch: [13, '1:00 PM'], snack: [16.5, '4:30 PM'], dinner: [19.5, '7:30 PM'] };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var n0 = function (n) { return Math.round(n).toLocaleString('en-IN'); };
  var orders = [], cur = null, day = 0;
  var GOALS = { loss: 'Healthy weight loss', maintain: 'Healthy living', gain: 'Healthy weight gain', muscle: 'Muscle building' };
  var DIETS = { veg: 'Vegetarian', nonveg: 'Non-vegetarian', vegan: 'Vegan' };
  var ACT = { sedentary: 'Mostly sitting', light: 'Lightly active', moderate: 'Moderately active', very: 'Very active' };

  function norm(o) {
    var d = o.plan_json || o.plan || null;
    return { id: String(o.id || ''), key: o.plan_key || o.planKey, status: o.status, tier: o.tier, profile: o.profile || {}, plan: d, tips: o.tips || [], at: new Date(o.created_at || o.createdAt || Date.now()), amount: o.amount_inr || o.amount || 0 };
  }
  function ready(o) { return o && o.plan && o.status !== 'in_review' && o.status !== 'draft'; }
  function dayIndex(o) { var n = o.plan.days.length, d = Math.floor((Date.now() - o.at.getTime()) / 864e5); return ((d % n) + n) % n; }
  function dayDate(o, i) { var d = new Date(o.at.getTime() + i * 864e5); return d; }
  var fmt = function (d, o) { return d.toLocaleDateString('en-IN', o); };

  function hello() { var h = new Date().getHours(); return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'; }
  function head(title, sub) {
    return '<div class="top"><div><h1>' + title + '</h1><p>' + sub + '</p></div><div style="display:flex;gap:12px;align-items:center"><div class="date">' + fmt(new Date(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + '</div><span class="ava" aria-hidden="true">' + esc(first.charAt(0).toUpperCase()) + '</span></div></div>';
  }
  function mealCard(m, dd, big) {
    var kc = m.items.reduce(function (s, i) { return s + i.kcal; }, 0), t = TIME[m.slot] || ['', ''];
    var items = big ? '<ul>' + m.items.map(function (i) { return '<li>' + esc(window.LB ? window.LB.short(i.name) : i.name) + '<span>' + (i.pieces ? i.pieces + ' ' + esc(i.pieceName) + ' · ' : '') + i.grams + ' g</span></li>'; }).join('') + '</ul>' : '';
    return '<div class="ml"><img src="' + (IMG[m.slot] || IMG.lunch) + '" alt="" loading="lazy" width="300" height="200"><div><span class="pill">' + t[1] + '</span><h4>' + esc(m.label) + '</h4><p>' + esc(m.name || '') + '</p>' + (big ? '' : '') + '<span class="kc">' + n0(kc) + ' kcal</span>' + items + '</div></div>';
  }
  function empty(msg) { return '<div class="card empty"><h2>' + msg + '</h2><p>Answer a few questions and we will build your plan. It takes about two minutes.</p><a class="btn" href="create-plan.html"><span>Create my diet plan</span></a></div>'; }
  function waiting() { return '<div class="wait"><h3>Your plan is with a dietitian</h3><p>Because of the health details you shared, a dietitian checks your plan before you see it. It will appear here, usually within 24 hours.</p></div>'; }

  function rateCard() {
    var o = cur; if (!o || !ready(o) || !o.id || !/^[0-9a-f-]{36}$/.test(o.id)) return '';
    var stars = [5, 4, 3, 2, 1].map(function (n) { return '<input type="radio" name="rv-r" id="rv' + n + '" value="' + n + '"><label for="rv' + n + '" title="' + n + ' star' + (n > 1 ? 's' : '') + '">&#9733;</label>'; }).join('');
    return '<div class="card rate" id="rate"><h3>Rate your plan</h3><p style="margin:0 0 12px;color:var(--mute)">Your honest review helps others. It appears on the website only after we approve it.</p>' +
      '<div class="rv-st" role="radiogroup" aria-label="Rating">' + stars + '</div>' +
      '<div class="fld"><label for="rv-b">Your review (10 to 400 characters)</label><textarea id="rv-b" maxlength="400" rows="3"></textarea></div>' +
      '<div class="fld"><label for="rv-n">Name to show</label><input id="rv-n" maxlength="40" value="' + esc(first) + '"></div>' +
      '<div class="fld"><label for="rv-c">City (optional)</label><input id="rv-c" maxlength="40"></div>' +
      '<label class="rv-k"><input type="checkbox" id="rv-k"> I agree my name, city and review can be shown on the Love biteee website.</label>' +
      '<button class="btn sm2" id="rv-go" type="button"><span>Send review</span></button><p id="rv-m" role="status" style="margin:10px 0 0"></p></div>';
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#rv-go')) return;
    var m = $('#rv-m'), r = $('input[name=rv-r]:checked'), o = cur;
    if (!r) { m.textContent = 'Please choose a star rating.'; return; }
    if ($('#rv-b').value.trim().length < 10) { m.textContent = 'Please write at least 10 characters.'; return; }
    if (!$('#rv-n').value.trim()) { m.textContent = 'Please add the name to show.'; return; }
    if (!$('#rv-k').checked) { m.textContent = 'Please tick the permission box.'; return; }
    var btn = $('#rv-go'); btn.disabled = true; m.textContent = 'Sending…';
    A.token().then(function (t) {
      if (!t || t === 'demo') { m.textContent = 'Reviews are not available in demo mode.'; btn.disabled = false; return; }
      return fetch('/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify({ orderId: o.id, rating: +r.value, body: $('#rv-b').value, name: $('#rv-n').value, city: $('#rv-c').value, consent: true }) })
        .then(function (x) { return x.json().then(function (j) { return { ok: x.ok, j: j }; }); })
        .then(function (x) { if (x.ok) { $('#rate').innerHTML = '<h3>Thank you</h3><p style="margin:0">Your review was sent. It will appear on the website once we approve it.</p>'; } else { btn.disabled = false; m.textContent = x.j.error === 'already_reviewed' ? 'You have already reviewed this plan.' : 'Could not send. Please try again.'; } });
    }).catch(function () { btn.disabled = false; m.textContent = 'Could not send. Please try again.'; });
  });

  var V = {
    home: function () {
      var o = cur, h = head(hello() + ', ' + esc(first) + '! <span aria-hidden="true">👋</span>', 'Here’s your personalised diet for a healthier you.');
      if (!o) return h + empty('You have no plan yet');
      if (!ready(o)) return h + waiting();
      var di = dayIndex(o), d = o.plan.days[di], nowH = new Date().getHours() + new Date().getMinutes() / 60;
      var nx = d.meals.filter(function (m) { return (TIME[m.slot] || [99])[0] > nowH; })[0] || d.meals[0], nxi = (TIME[nx.slot] || ['', ''])[1];
      return h + '<div class="banner2"><div class="tx"><h2><span style="font-weight:500;font-style:italic;color:var(--grn)">Your Personalised</span><br>Diet Plan</h2><p>Healthy, delicious and made for your goals.</p><button class="btn" data-go="plan"><span>View My Diet Plan</span><svg aria-hidden="true"><use href="#arr"/></svg></button></div><img src="media/hero-thali.webp" alt="" width="830" height="477"></div>' +
        '<div class="cols"><div class="card"><h2 class="sec">Today’s Meals</h2><div class="meals">' + d.meals.map(function (m) { return mealCard(m, d); }).join('') + '</div></div>' +
        '<div class="next"><h3>Next Meal</h3><span class="tm">' + nxi + '</span><h4>' + esc(nx.label) + '</h4><p>' + esc(nx.name || '') + '</p><p style="margin-top:8px;font-size:14px;color:var(--mute)">' + nx.items.slice(0, 3).map(function (i) { return esc(window.LB ? window.LB.short(i.name) : i.name); }).join(', ') + '</p></div></div>';
    },
    plan: function () {
      var o = cur, h = head('My Diet Plan', 'Your personalised ' + (o && o.plan ? o.plan.days.length + '-day' : '') + ' meal plan');
      if (!o) return h + empty('You have no plan yet');
      if (!ready(o)) return h + waiting();
      var days = o.plan.days, d = days[day], t = o.plan.targets;
      var tabs = '<div class="bar"><div class="seg" role="tablist"><button role="tab" aria-selected="true" data-pt="w">Weekly Plan</button><button role="tab" aria-selected="false" data-pt="d">Plan Details</button></div><button class="btn sm2" id="dl"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg><span>Download PDF</span></button></div>';
      var chips = days.length > 1 ? '<div class="dchips" role="tablist">' + days.map(function (x, i) { var dt = dayDate(o, i); return '<button role="tab" aria-selected="' + (i === day) + '" data-day="' + i + '"><b>' + fmt(dt, { weekday: 'short' }) + '</b>' + fmt(dt, { month: 'short', day: 'numeric' }) + '</button>'; }).join('') + '</div>' : '';
      var tot = d.totals;
      var wk = '<div id="pw">' + chips + '<div class="tp"><h2 class="sec">' + (days.length > 1 ? 'Day ' + (day + 1) : 'Your day') + '</h2><span class="tag">' + esc(PL[o.key] ? PL[o.key][0] : '') + ' plan</span></div><div class="pm">' + d.meals.map(function (m) { return mealCard(m, d, true); }).join('') + '</div>' +
        '<div class="tot2"><span><b>' + n0(tot.kcal) + '</b>kcal</span><span><b>' + tot.p + ' g</b>protein</span><span><b>≈ ₹' + n0(tot.cost) + '</b>food cost</span><span style="margin-left:auto;color:var(--mute)">Target ' + n0(t.kcal) + ' kcal, ' + t.protein + ' g protein</span></div></div>';
      var tot3 = t.protein * 4 + t.carbs * 4 + t.fat * 9, pp = Math.round(t.protein * 4 / tot3 * 100), cp = Math.round(t.carbs * 4 / tot3 * 100);
      var dt = '<div id="pd" hidden><div class="det"><div class="card"><h2 class="sec">Daily Nutrition Target</h2><div class="ring" style="background:conic-gradient(var(--mar) 0 ' + pp + '%,var(--grn2) ' + pp + '% ' + (pp + cp) + '%,#E8B94A ' + (pp + cp) + '% 100%)"><div><b>' + n0(t.kcal) + '</b>kcal / day</div></div><div class="kv"><div><span>Protein</span>' + t.protein + ' g</div><div><span>Carbohydrates</span>' + t.carbs + ' g</div><div><span>Fat</span>' + t.fat + ' g</div></div></div>' +
        '<div class="card"><h2 class="sec">Tips for you</h2><ul style="padding-left:18px;margin:0;display:grid;gap:10px">' + (o.tips.length ? o.tips : ['Weigh cooked foods on a kitchen scale for the first week.', 'Spread protein across the day.', 'Tap Swap in your plan if a food does not suit you.']).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div><p class="samp">Prototype food values and prices are indicative estimates. General guidance, not medical advice.</p></div>';
      return h + tabs + wk + dt;
    },
    grocery: function () {
      var o = cur, h = head('Grocery List <span aria-hidden="true">🌿</span>', 'Ingredients for your personalised diet plan');
      if (!ready(o)) return h + (o ? waiting() : empty('You have no plan yet'));
      var acc = {}, F = {}; (window.FOODS || []).forEach(function (f) { F[f.id] = f; });
      o.plan.days.forEach(function (d) { d.meals.forEach(function (m) { m.items.forEach(function (i) { var k = i.id; acc[k] = acc[k] || { name: window.LB ? window.LB.short(i.name) : i.name, g: 0, group: (F[k] || {}).group || '' }; acc[k].g += i.grams; }); }); });
      var cat = function (g) { return /Veg|Fruit/.test(g) ? 'Vegetables & fruit' : /Cereal|Millet|Bakery/.test(g) ? 'Grains & millets' : /Dairy/.test(g) ? 'Dairy' : /Pulse|Soy|Egg|Meat|Fish|Nuts/.test(g) ? 'Protein' : 'Spices, oils & others'; };
      var by = {}; Object.keys(acc).forEach(function (k) { var a = acc[k], c = cat(a.group); (by[c] = by[c] || []).push(a); });
      var saved = {}; try { saved = JSON.parse(localStorage.getItem('lb_gro_' + o.id)) || {}; } catch (e) { saved = {}; }
      var qty = function (g) { return g >= 1000 ? (g / 1000).toFixed(1).replace('.0', '') + ' kg' : Math.ceil(g / 10) * 10 + ' g'; };
      var cats = Object.keys(by);
      var cols = cats.map(function (c) { return '<div class="card gc"><h3>' + c + '</h3>' + by[c].sort(function (a, b) { return b.g - a.g; }).map(function (a) { return '<label><input type="checkbox" data-k="' + esc(a.name) + '"' + (saved[a.name] ? ' checked' : '') + '><span>' + esc(a.name) + '</span><span>' + qty(a.g) + '</span></label>'; }).join('') + '</div>'; }).join('');
      return h + '<div class="hero2"><div class="tx"><h2><i style="font-weight:500;color:var(--grn)">Your Weekly</i><br>Grocery List</h2><p>Everything you need for ' + o.plan.days.length + ' day' + (o.plan.days.length > 1 ? 's' : '') + ' of healthy meals</p><button class="btn sm2" onclick="print()"><span>Print list</span></button></div><img src="media/st2.webp" alt="" loading="lazy"></div>' +
        '<div class="card" style="margin-bottom:18px"><div class="sum"><span><b>' + Object.keys(acc).length + '</b>Items</span><span><b>' + cats.length + '</b>Categories</span><span><b>' + o.plan.days.length + '</b>Days</span></div></div><div class="gcols">' + cols + '</div>';
    },
    account: function () {
      var o = cur, p = (o && o.profile) || {}, h = head('Account & Preferences', 'Manage your profile, diet preferences and health information.');
      var row = function (a, b) { return '<div><span>' + a + '</span>' + esc(b || '—') + '</div>'; };
      var sub = o ? '<div class="sub"><h3>My Plan</h3><div class="big">' + esc(PL[o.key] ? PL[o.key][0] : '') + ' <span class="stat">' + (ready(o) ? 'Ready' : 'In review') + '</span></div><p style="margin:10px 0 0">Bought ' + fmt(o.at, { day: 'numeric', month: 'short', year: 'numeric' }) + '. Covers ' + (PL[o.key] ? PL[o.key][1] : '') + ' day(s). One payment, no renewals.</p></div>' : '<div class="sub"><h3>No plan yet</h3><p>Plans are paid once, from ₹199.</p></div>';
      var inv = orders.length ? '<table style="width:100%;border-collapse:collapse"><tr style="text-align:left;color:var(--mute)"><th>Ref</th><th>Date</th><th>Amount</th><th>Status</th></tr>' + orders.map(function (x) { return '<tr><td>' + esc(x.id.slice(0, 8).toUpperCase()) + '</td><td>' + fmt(x.at, { day: 'numeric', month: 'short', year: 'numeric' }) + '</td><td>₹' + n0(x.amount || (PL[x.key] ? { starter: 199, personal: 399, plus: 699 }[x.key] : 0)) + '</td><td><span class="stat">Paid</span></td></tr>'; }).join('') + '</table>' : '<p style="color:var(--mute)">No orders yet.</p>';
      return h + '<button class="outbtn" id="out2" type="button">Log out</button>' + '<div class="card" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:18px"><span class="ava" style="width:72px;height:72px;font-size:30px">' + esc(first.charAt(0).toUpperCase()) + '</span><div style="flex:1"><h2 class="sec" style="margin:0">' + esc(U.name) + '</h2><p style="margin:4px 0 0;color:var(--mute)">' + esc(U.email) + '</p></div><div><small style="color:var(--mute)">Your goal</small><div style="font:600 22px Besley,serif;color:var(--grn)">' + esc(GOALS[p.goal] || '—') + '</div></div><a class="btn sm2" href="create-plan.html"><span>New plan</span></a></div>' +
        '<div class="acc"><div style="display:grid;gap:18px"><div class="card"><h3>Diet &amp; lifestyle</h3><div class="kv">' + row('Food type', DIETS[p.diet]) + row('Activity', ACT[p.activity]) + row('Daily food budget', p.budget ? '₹' + p.budget : 'No limit') + row('Work', p.life && p.life.work) + '</div></div>' +
        '<div class="card"><h3>Allergies &amp; health</h3><div class="kv">' + row('Allergies', (p.allergies || []).join(', ') || 'None') + row('Health conditions', (p.health || []).join(', ') || 'None shared') + '</div></div>' +
        '<div class="card"><h3>Your privacy matters</h3><p style="margin:0;color:var(--mute)">Your health information is kept private and used only to create your plan. <a href="data-request.html" style="color:var(--mar)">Ask for your data or deletion</a>.</p></div></div>' +
        '<div style="display:grid;gap:18px;align-content:start">' + sub + rateCard() + '<div class="card"><h3>Orders</h3>' + inv + '</div></div></div>';
    },
    help: function () {
      var h = head('Help &amp; Support', 'We’re here to make your diet journey smooth and personalised.');
      var plus = cur && cur.key === 'plus';
      var faq = [['How can I get my personalised diet plan?', 'Pick a plan, answer a few questions and pay once. Your plan appears here in the dashboard.'], ['Can I change my diet plan later?', 'Tap Swap on any food in your plan. For a new goal or body measurements, create a new plan.'], ['How do I download my plan as a PDF?', 'Open My Diet Plan and tap Download PDF.'], ['What is included in the Plus plan?', 'A 14-day plan checked by a dietitian. It is needed if you share certain health conditions.'], ['Is there a renewal or subscription?', 'No. Every plan is a single payment.']];
      return h + '<div class="help"><div class="card"><span class="stat">Plan benefit</span><h2 class="sec" style="margin-top:12px;font-size:34px">Chat with your <br>Dietitian</h2><p>' + (plus ? 'Your Plus plan is reviewed by a dietitian. Questions about your plan can go to support below.' : 'Plus plan members get a dietitian review of their plan.') + '</p><a class="btn sm2" href="plans.html"><span>' + (plus ? 'See Plus plan' : 'See plans') + '</span></a></div>' +
        '<div class="card"><h2 class="sec">Still need help?</h2><div class="fld"><label for="hs">Subject</label><input id="hs" maxlength="80"></div><div class="fld"><label for="hm">Your message</label><input id="hm" maxlength="400"></div><button class="btn sm2" id="hsend"' + (SUPPORT_EMAIL ? '' : ' disabled') + '><span>Send message</span></button>' + (SUPPORT_EMAIL ? '' : '<p class="samp" style="text-align:left">Messaging opens once Love biteee adds a support address.</p>') + '</div></div>' +
        '<div class="card faq"><h2 class="sec">Frequently Asked Questions</h2>' + faq.map(function (f) { return '<details><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>'; }).join('') + '</div>';
    }
  };

  var view = 'home';
  function show(v) {
    view = v; var m = $('#v'); m.innerHTML = V[v]();
    $$('.sb nav button').forEach(function (b) { b.setAttribute('aria-current', b.dataset.go === v ? 'page' : 'false'); if (b.dataset.go !== v) b.removeAttribute('aria-current'); });
    $$('[data-go]', m).forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.go); }); });
    $$('[data-day]', m).forEach(function (b) { b.addEventListener('click', function () { day = +b.dataset.day; show('plan'); }); });
    $$('[data-pt]', m).forEach(function (b) { b.addEventListener('click', function () { var d = b.dataset.pt === 'd'; $('#pw').hidden = d; $('#pd').hidden = !d; $$('[data-pt]', m).forEach(function (x) { x.setAttribute('aria-selected', x === b); }); }); });
    $$('.gc input', m).forEach(function (c) { c.addEventListener('change', function () { var s = {}; try { s = JSON.parse(localStorage.getItem('lb_gro_' + cur.id)) || {}; } catch (e) { s = {}; } s[c.dataset.k] = c.checked; localStorage.setItem('lb_gro_' + cur.id, JSON.stringify(s)); }); });
    var dl = $('#dl'); if (dl) dl.addEventListener('click', function () { pdf(dl); });
    var hs = $('#hsend'); if (hs) hs.addEventListener('click', function () { location.href = 'mailto:' + SUPPORT_EMAIL + '?subject=' + encodeURIComponent($('#hs').value) + '&body=' + encodeURIComponent($('#hm').value); });
    history.replaceState(null, '', '#' + v); window.scrollTo(0, 0);
  }
  function pdf(btn) {
    var o = cur, t = o.plan.targets, label = btn.innerHTML; btn.disabled = true; btn.querySelector('span').textContent = 'Preparing PDF…';
    A.headers().then(function (hh) {
      hh['content-type'] = 'application/json';
      return fetch('/api/plan-pdf', { method: 'POST', headers: hh, body: JSON.stringify({ goal: GOALS[(o.profile || {}).goal] || '', name: U.name, planName: PL[o.key] ? PL[o.key][0] : 'Your', days: o.plan.days, targets: { kcal: t.kcal, protein: t.protein, carbs: t.carbs, fat: t.fat }, tips: o.tips }) });
    }).then(function (r) { if (!r.ok) throw new Error('pdf'); return r.blob(); }).then(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'love-biteee-plan.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); })
      .catch(function () { window.print(); }).then(function () { btn.disabled = false; btn.innerHTML = label; });
  }
  $$('.sb nav button').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.go); }); });
  $('#out').addEventListener('click', function () { A.signOut(); location.href = 'index.html'; });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#out2')) { A.signOut(); location.href = 'index.html'; } });
  A.plans().then(function (a) {
    orders = a.map(norm); cur = orders.filter(ready)[0] || orders[0] || null;
    var h = location.hash.replace('#', ''); show(V[h] ? h : 'home');
  });
})();
