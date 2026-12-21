// The automation: validate -> triage -> build in code -> (pay) -> AI names -> review or send.
import { LB, PLANS, CHANGE_PRICE } from './engine.js';
import { getPrices } from './cms.js';
import { clean, fetchT } from './util.js';
import { aiNames } from './ai.js';
import { planPdf } from './pdf.js';
import { sendMail, planEmail, paidEmail, changePaidEmail } from './mail.js';
import { audit } from './sb.js';

const GOALS = ['loss', 'maintain', 'gain', 'muscle'], ACT = ['sedentary', 'light', 'moderate', 'very'], DIETS = ['veg', 'nonveg', 'vegan'], BUDGETS = [0, 150, 250, 400];
const ALLERGIES = ['Milk', 'Gluten', 'Nuts', 'Egg', 'Fish and shellfish', 'Soy', 'Sesame'];
const HEALTH = ['Diabetes', 'Thyroid condition', 'PCOS or PCOD', 'Heart or blood pressure', 'Kidney condition', 'Pregnant or breastfeeding', 'Eating disorder history'];
const GOAL_TXT = { loss: 'lose weight gently', maintain: 'eat well and keep weight', gain: 'gain weight healthily', muscle: 'build muscle' };

// Never trust the browser: every field is re-checked here.
const REGIONS = ['tamil-nadu', 'kerala', 'karnataka', 'andhra-telangana', 'west', 'north', 'east', 'mixed'];
const LIFE = { work: ['fulltime', 'parttime', 'shift', 'student', 'flexible'], sleep: ['lt6', '6to7', '7to8', 'gt8'], cook: ['enjoy', 'some', 'limited', 'none'] };
export function validateProfile(b) {
  if (!b || typeof b !== 'object') return { error: 'bad_input' };
  const n = v => Number(v);
  const p = {
    name: clean(b.name, 60), phone: String(b.phone || '').replace(/\D/g, ''), email: clean(b.email, 100).toLowerCase(),
    age: n(b.age), sex: b.sex, height: n(b.height), weight: n(b.weight), goal: b.goal, activity: b.activity, budget: n(b.budget || 0), diet: b.diet, region: REGIONS.includes(b.region) ? b.region : '',
    allergies: (Array.isArray(b.allergies) ? b.allergies : []).filter(a => ALLERGIES.includes(a)),
    health: (Array.isArray(b.health) ? b.health : []).filter(h => HEALTH.includes(h)),
    life: Object.fromEntries(Object.keys(LIFE).map(k => [k, LIFE[k].includes(b.life && b.life[k]) ? b.life[k] : ''])),
    picks: (Array.isArray(b.picks) ? b.picks : []).map(Number).filter(i => Number.isInteger(i) && LB.byId[i]).slice(0, 80),
  };
  if (p.name.length < 2) return { error: 'name' };
  if (!/^[6-9]\d{9}$/.test(p.phone)) return { error: 'phone' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email)) return { error: 'email' };
  if (!(p.age >= 18 && p.age <= 90)) return { error: 'age' };
  if (!['female', 'male'].includes(p.sex)) return { error: 'sex' };
  if (!(p.height >= 120 && p.height <= 220)) return { error: 'height' };
  if (!(p.weight >= 30 && p.weight <= 250)) return { error: 'weight' };
  if (!GOALS.includes(p.goal) || !ACT.includes(p.activity) || !DIETS.includes(p.diet) || !BUDGETS.includes(p.budget)) return { error: 'choices' };
  return { p };
}

export async function createOrder(env, db, p, planKey, userId) {
  const plan = PLANS[planKey]; if (!plan) return { error: 'plan' };
  const price = (await getPrices(env)).price;    // the price set in the content editor
  const a = LB.assess(p);
  if (a.blocked) return { error: 'blocked', reasons: a.reasons };
  const built = LB.build(p, plan.days);
  const cust = await db.insert('customers', { name: p.name, phone: p.phone, email: p.email });
  // Health details are kept apart from contact details so a reviewer only sees what they need.
  const anon = { age: p.age, sex: p.sex, height: p.height, weight: p.weight, goal: p.goal, activity: p.activity, budget: p.budget, diet: p.diet, region: p.region, allergies: p.allergies, health: p.health, life: p.life };
  const order = await db.insert('orders', { customer_id: cust.id, user_id: userId || null, plan_key: planKey, amount_inr: price, status: 'draft', tier: a.tier, reasons: a.reasons, profile: anon, plan_json: built });
  return { order, tier: a.tier, built, price };
}

// Called once payment is confirmed (webhook) or immediately in demo mode. Safe to call twice.
// Safety net for a missed webhook or a dropped connection: ask Razorpay directly whether this order was paid, and finish it if so.
export async function reconcileOrder(env, db, o) {
  if (!o || o.status !== 'draft' || !o.razorpay_order_id || !env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return o ? o.status : null;
  try {
    const r = await fetchT('https://api.razorpay.com/v1/orders/' + encodeURIComponent(o.razorpay_order_id) + '/payments', { headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET) } }, 10000);
    if (!r.ok) return o.status;
    const pay = ((await r.json()).items || []).find(p => p.status === 'captured' && p.currency === 'INR' && p.amount === o.amount_inr * 100);
    if (!pay) return o.status;
    return (await finalizeOrder(env, db, o.id, pay.id)).status || o.status;
  } catch { return o.status; }
}
// Finish any unconfirmed orders of one member that were opened recently.
export async function reconcileUser(env, db, userId) {
  try {
    const since = new Date(Date.now() - 3 * 86400000).toISOString();
    const rows = await db.select('orders', 'user_id=eq.' + encodeURIComponent(userId) + '&status=eq.draft&razorpay_order_id=not.is.null&created_at=gte.' + since + '&select=id,status,razorpay_order_id,amount_inr&order=created_at.desc&limit=5');
    for (const o of rows || []) await reconcileOrder(env, db, o);
  } catch { /* never block the page */ }
}
// A paid 99 change request becomes open for the reviewers, and the customer is told we have it.
export async function openChange(env, db, c) {
  if (c.status !== 'awaiting_payment') return;
  await db.update('change_requests', 'id=eq.' + c.id + '&status=eq.awaiting_payment', { status: 'open' });
  const cu = c.orders && c.orders.customers;
  if (cu && cu.email) { try { await sendMail(env, { to: cu.email, subject: 'We have your payment. Your change is with our team', html: changePaidEmail(cu.name || 'there', env.SITE_URL) }); } catch { /* never block on email */ } }
}
export async function reconcileChanges(env, db, userId) {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return;
  try {
    const rows = await db.select('change_requests', 'user_id=eq.' + encodeURIComponent(userId) + '&status=eq.awaiting_payment&razorpay_order_id=not.is.null&select=id,status,amount_inr,razorpay_order_id,orders(customers(name,email))&limit=5');
    for (const c of rows || []) {
      const r = await fetchT('https://api.razorpay.com/v1/orders/' + encodeURIComponent(c.razorpay_order_id) + '/payments', { headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET) } }, 10000);
      if (r.ok && ((await r.json()).items || []).some(p => p.status === 'captured' && p.currency === 'INR' && p.amount === c.amount_inr * 100)) await openChange(env, db, c);
    }
  } catch { /* never block the page */ }
}
export async function finalizeOrder(env, db, orderId, paymentId, lang = 'en') {
  const [o] = await db.select('orders', 'id=eq.' + orderId + '&select=*,customers(name,email)');
  if (!o) return { error: 'not_found' };
  if (o.status !== 'draft') return { status: o.status, already: true };
  const built = o.plan_json, prof = o.profile;
  // AI step: dish names and tips only. If it fails the rule-based names stay.
  const names = built.days.map(d => d.meals.map(m => m.items.map(i => LB.short(i.name))));
  const ai = await aiNames(env, { days: names, goal: GOAL_TXT[prof.goal], diet: prof.diet, lang });
  let tips = [];
  if (ai) { ai.days.forEach((ds, di) => ds.forEach((n, mi) => { built.days[di].meals[mi].name = n; })); tips = ai.tips; }
  // Nothing is sent instantly. Every plan is reviewed: admin only (no medical condition) or doctor + admin (medical condition).
  const review = true;
  // A second payment from an account that already has a plan: keep it, but tell the admin so it can be refunded by hand.
  if (o.user_id) {
    try {
      const other = await db.select('orders', 'user_id=eq.' + encodeURIComponent(o.user_id) + '&id=neq.' + orderId + '&status=in.(in_review,paid,approved,sent)&select=id&limit=1');
      if (other && other.length) {
        await audit(env, 'system', 'duplicate_payment', orderId, { other: other[0].id });
        if (env.DIETITIAN_EMAIL) await sendMail(env, { to: env.DIETITIAN_EMAIL, subject: 'Possible double payment', html: `<p>A customer paid twice (order ${orderId.slice(0, 8)}). Please check Razorpay and decide whether to refund one payment.</p>` });
      }
    } catch { /* never block */ }
  }
  const patch = { razorpay_payment_id: paymentId || null, paid_at: new Date().toISOString(), plan_json: built, tips, status: review ? 'in_review' : 'paid' };
  const claimed = await db.update('orders', 'id=eq.' + orderId + '&status=eq.draft', patch);
  if (!claimed) return { status: 'in_review', already: true };          // the webhook and a page check can arrive together: only one may send the emails
  if (review) {
    if (env.DIETITIAN_EMAIL) await sendMail(env, { to: env.DIETITIAN_EMAIL, subject: 'Plan waiting for review', html: `<p>A ${o.tier === 'review' ? 'medical-condition' : 'standard'} plan is waiting for review (target ${o.tier === 'review' ? '24 to 48 hours' : '6 to 12 hours'}).</p><p><a href="${env.SITE_URL || ''}/review.html">Open the review console</a></p>` });
    if (o.customers && o.customers.email) { try { await sendMail(env, { to: o.customers.email, subject: 'We have your payment. Your plan is with our team', html: paidEmail(o.customers.name || 'there', o.tier === 'review', env.SITE_URL) }); } catch { /* never block on email */ } }
    await audit(env, 'system', 'queued_for_review', orderId, { reasons: o.reasons });
    return { status: 'in_review' };
  }
  const sent = await deliver(env, db, { ...o, plan_json: built, tips }, false, '');
  return { status: sent ? 'sent' : 'paid' };
}

export async function deliver(env, db, o, reviewed, notes) {
  const plan = PLANS[o.plan_key];
  const t = o.plan_json.targets;
  const GN = { loss: 'Healthy weight loss', maintain: 'Healthy living', gain: 'Healthy weight gain', muscle: 'Muscle building' };
  const pdf = planPdf({ goal: GN[o.profile && o.profile.goal] || '', name: o.customers.name, planName: plan.name, days: o.plan_json.days, targets: t, tips: o.tips, reviewerNotes: notes, reviewed, orderRef: String(o.id).slice(0, 8).toUpperCase() });
  const ok = await sendMail(env, { to: o.customers.email, subject: 'Your Love biteee diet plan', html: planEmail(o.customers.name, reviewed, env.SITE_URL), pdf });
  // The plan is released to the member's dashboard even if the email fails, so the 7-day change window always starts.
  await db.update('orders', 'id=eq.' + o.id, { status: 'sent', sent_at: new Date().toISOString() });
  return ok;
}

// Recompute every number from the foods table after a reviewer edits grams or removes items.
export function recomputePlan(plan) {
  const out = JSON.parse(JSON.stringify(plan));
  out.days.forEach(d => {
    d.meals.forEach(m => {
      m.items = (m.items || []).filter(i => LB.byId[i.id] && Number(i.grams) > 0);
      m.items.forEach(i => {
        const f = LB.byId[i.id], g = Math.min(600, Math.max(5, Math.round(Number(i.grams) / 5) * 5)), k = g / 100;
        i.grams = g; i.kcal = Math.round(f.k * k); i.p = +(f.p * k).toFixed(1); i.c = +(f.c * k).toFixed(1); i.f = +(f.f * k).toFixed(1); i.cost = Math.round(f.rs * k * 10) / 10;
        if (f.piece) { i.pieces = Math.max(1, Math.round(g / f.pg)); i.pieceName = f.piece; i.grams = i.pieces * f.pg; } else { delete i.pieces; delete i.pieceName; }
      });
      if (typeof m.name === 'string') m.name = m.name.replace(/[<>]/g, '').slice(0, 80);
    });
    const t = { kcal: 0, p: 0, c: 0, f: 0, cost: 0 };
    d.meals.forEach(m => m.items.forEach(i => { t.kcal += i.kcal; t.p += i.p; t.c += i.c; t.f += i.f; t.cost += i.cost; }));
    d.totals = { kcal: Math.round(t.kcal), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f), cost: Math.round(t.cost) };
  });
  return out;
}
