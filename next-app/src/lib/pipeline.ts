// The automation: validate -> triage -> build in code -> (pay) -> AI names -> review or send.
import { LB, PLANS, CHANGE_PRICE } from '../engine/plans';
import { getPrices } from './cms';
import { clean, fetchT, esc } from './util';
import { aiNames } from './ai';
import { checkAutoPlan } from './agent/guard';
import { planPdf } from './pdf';
import { sendMail, planEmail, autoPlanEmail, paidEmail, changePaidEmail } from './mail';
import { audit, type Db, type Row } from './sb';
import type { Env } from './env';
import type { Profile } from '../engine/engine';

const GOALS = ['loss', 'maintain', 'gain', 'muscle'], ACT = ['sedentary', 'light', 'moderate', 'very'], DIETS = ['veg', 'nonveg', 'vegan'], BUDGETS = [0, 150, 250, 400];
const ALLERGIES = ['Milk', 'Gluten', 'Nuts', 'Egg', 'Fish and shellfish', 'Soy', 'Sesame'];
const HEALTH = ['Diabetes', 'Thyroid condition', 'PCOS or PCOD', 'Heart or blood pressure', 'Kidney condition', 'Pregnant or breastfeeding', 'Eating disorder history'];
const GOAL_TXT: Record<string, string> = { loss: 'lose weight gently', maintain: 'eat well and keep weight', gain: 'gain weight healthily', muscle: 'build muscle' };

// Never trust the browser: every field is re-checked here.
const REGIONS = ['tamil-nadu', 'kerala', 'karnataka', 'andhra-telangana', 'west', 'north', 'east', 'mixed'];
const LIFE: Record<string, string[]> = { work: ['fulltime', 'parttime', 'shift', 'student', 'flexible'], sleep: ['lt6', '6to7', '7to8', 'gt8'], cook: ['enjoy', 'some', 'limited', 'none'] };
export type ValidProfile = Profile & { name: string; phone: string; email: string; region: string; life: Record<string, string> };
export function validateProfile(b: Row | null | undefined): { error: string; p?: undefined } | { p: ValidProfile; error?: undefined } {
  if (!b || typeof b !== 'object') return { error: 'bad_input' };
  const n = (v: unknown) => Number(v);
  const p = {
    name: clean(b.name, 60), phone: (d => d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d)(String(b.phone || '').replace(/\D/g, '')), email: clean(b.email, 100).toLowerCase(),
    age: n(b.age), sex: b.sex, height: n(b.height), weight: n(b.weight), goal: b.goal, activity: b.activity, goalKg: n(b.goalKg || 0), budget: n(b.budget || 0), diet: b.diet, region: REGIONS.includes(b.region) ? b.region : '',
    allergies: (Array.isArray(b.allergies) ? b.allergies : []).filter((a: string) => ALLERGIES.includes(a)),
    health: (Array.isArray(b.health) ? b.health : []).filter((h: string) => HEALTH.includes(h)),
    life: Object.fromEntries(Object.keys(LIFE).map(k => [k, LIFE[k].includes(b.life && b.life[k]) ? b.life[k] : ''])),
    picks: (Array.isArray(b.picks) ? b.picks : []).map(Number).filter((i: number) => Number.isInteger(i) && LB.byId[i]).slice(0, 80),
  };
  if (p.name.length < 2) return { error: 'name' };
  if (!/^[6-9]\d{9}$/.test(p.phone)) return { error: 'phone' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email)) return { error: 'email' };
  if (!(p.age >= 18 && p.age <= 90)) return { error: 'age' };
  if (!['female', 'male'].includes(p.sex)) return { error: 'sex' };
  if (!(p.height >= 120 && p.height <= 220)) return { error: 'height' };
  if (!(p.weight >= 30 && p.weight <= 250)) return { error: 'weight' };
  if (!GOALS.includes(p.goal) || !ACT.includes(p.activity) || !DIETS.includes(p.diet) || !BUDGETS.includes(p.budget)) return { error: 'choices' };
  if (p.goalKg && !(p.goalKg >= 1 && p.goalKg <= 60)) return { error: 'goalKg' };
  return { p };
}

// Only names that really are plans. A plain lookup would also accept names like "constructor" or "__proto__".
const planOf = (key: string) => (Object.prototype.hasOwnProperty.call(PLANS, key) ? PLANS[key] : undefined);
export async function createOrder(env: Env, db: Db, p: ValidProfile, planKey: string, userId?: string | null): Promise<Row> {
  const plan = planOf(planKey); if (!plan) return { error: 'plan' };
  const price = (await getPrices(env)).price;    // the price set in the content editor
  const a = LB.assess(p);
  if (a.blocked) return { error: 'blocked', reasons: a.reasons };
  const built = LB.build(p, plan.days);
  const cust = await db.insert('customers', { name: p.name, phone: p.phone, email: p.email });
  // Health details are kept apart from contact details so a reviewer only sees what they need.
  const anon = { age: p.age, sex: p.sex, height: p.height, weight: p.weight, goal: p.goal, activity: p.activity, goalKg: p.goalKg, budget: p.budget, diet: p.diet, region: p.region, allergies: p.allergies, health: p.health, life: p.life };
  const order = await db.insert('orders', { customer_id: cust.id, user_id: userId || null, plan_key: planKey, amount_inr: price, status: 'draft', tier: a.tier, reasons: a.reasons, profile: anon, plan_json: built });
  return { order, tier: a.tier, built, price };
}

// A member already has an unpaid order with a payment started: reuse it instead of making a second one that could also be paid.
// The saved answers and plan are refreshed, because the person may have changed them. Returns null when there is nothing to reuse.
// Unpaid drafts that can never be paid (the payment was never opened, or a day has passed) are closed so they do not block a new order.
export async function closeStaleDrafts(db: Db, userId: string): Promise<void> {
  const u = 'user_id=eq.' + encodeURIComponent(userId) + '&status=eq.draft&razorpay_payment_id=is.null';
  await db.update('orders', u + '&razorpay_order_id=is.null&created_at=lt.' + new Date(Date.now() - 120000).toISOString(), { status: 'expired' });
  await db.update('orders', u + '&created_at=lt.' + new Date(Date.now() - 24 * 3600000).toISOString(), { status: 'expired' });
}
export async function reuseDraft(env: Env, db: Db, p: ValidProfile, planKey: string, userId: string): Promise<Row | null> {
  const since = new Date(Date.now() - 24 * 3600000).toISOString();
  const rows = await db.select('orders', 'user_id=eq.' + encodeURIComponent(userId) + '&status=eq.draft&razorpay_order_id=not.is.null&created_at=gte.' + since + '&select=id,razorpay_order_id,amount_inr&order=created_at.desc&limit=1');
  const d = rows && rows[0]; if (!d) return null;
  const plan = planOf(planKey); if (!plan) return null;
  const price = (await getPrices(env)).price;
  if (d.amount_inr !== price) return null;                         // the price changed: start a fresh order
  const a = LB.assess(p); if (a.blocked) return null;
  const anon = { age: p.age, sex: p.sex, height: p.height, weight: p.weight, goal: p.goal, activity: p.activity, goalKg: p.goalKg, budget: p.budget, diet: p.diet, region: p.region, allergies: p.allergies, health: p.health, life: p.life };
  await db.update('orders', 'id=eq.' + d.id + '&status=eq.draft', { tier: a.tier, reasons: a.reasons, profile: anon, plan_json: LB.build(p, plan.days) });
  return { id: d.id, razorpay_order_id: d.razorpay_order_id, amount_inr: d.amount_inr, tier: a.tier };
}

// Called once payment is confirmed (webhook) or immediately in demo mode. Safe to call twice.
// Safety net for a missed webhook or a dropped connection: ask Razorpay directly whether this order was paid, and finish it if so.
export async function reconcileOrder(env: Env, db: Db, o: Row | null | undefined): Promise<string | null> {
  if (!o || !['draft', 'expired'].includes(o.status) || !o.razorpay_order_id || !env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return o ? o.status : null;
  try {
    const r = await fetchT('https://api.razorpay.com/v1/orders/' + encodeURIComponent(o.razorpay_order_id) + '/payments', { headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET) } }, 10000);
    if (!r.ok) return o.status;
    const pay = (((await r.json()) as Row).items || []).find((p: Row) => p.status === 'captured' && p.currency === 'INR' && p.amount === o.amount_inr * 100);
    if (!pay) return o.status;
    return (await finalizeOrder(env, db, o.id, pay.id)).status || o.status;
  } catch { return o.status; }
}
// Finish any unconfirmed orders of one member that were opened recently.
export async function reconcileUser(env: Env, db: Db, userId: string): Promise<void> {
  try {
    const since = new Date(Date.now() - 3 * 86400000).toISOString();
    const rows = await db.select('orders', 'user_id=eq.' + encodeURIComponent(userId) + '&status=in.(draft,expired)&razorpay_order_id=not.is.null&created_at=gte.' + since + '&select=id,status,razorpay_order_id,amount_inr&order=created_at.desc&limit=5');
    for (const o of rows || []) await reconcileOrder(env, db, o);
    // A paid automatic plan that was never sent (the connection dropped half way) is finished the next time the member opens the page.
    const stuck = await db.select('orders', 'user_id=eq.' + encodeURIComponent(userId) + '&status=eq.paid&sent_at=is.null&select=id,razorpay_payment_id&limit=3');
    for (const o of stuck || []) await finalizeOrder(env, db, o.id, o.razorpay_payment_id);
  } catch { /* never block the page */ }
}
// A paid 99 change request becomes open for the reviewers, and the customer is told we have it.
export async function openChange(env: Env, db: Db, c: Row): Promise<void> {
  if (c.status !== 'awaiting_payment') return;
  const claimed = await db.update('change_requests', 'id=eq.' + c.id + '&status=eq.awaiting_payment', { status: 'open' });
  if (!claimed) return;                                            // the webhook and a page check can arrive together: only one may send the email
  const cu = c.orders && c.orders.customers;
  if (cu && cu.email) { try { await sendMail(env, { to: cu.email, subject: 'We have your payment. Your change is with our team', html: changePaidEmail(cu.name || 'there', env.SITE_URL) }); } catch { /* never block on email */ } }
}
export async function reconcileChanges(env: Env, db: Db, userId: string): Promise<void> {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return;
  try {
    const rows = await db.select('change_requests', 'user_id=eq.' + encodeURIComponent(userId) + '&status=eq.awaiting_payment&razorpay_order_id=not.is.null&select=id,status,amount_inr,razorpay_order_id,orders(customers(name,email))&limit=5');
    for (const c of rows || []) {
      const r = await fetchT('https://api.razorpay.com/v1/orders/' + encodeURIComponent(c.razorpay_order_id) + '/payments', { headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET) } }, 10000);
      if (r.ok && (((await r.json()) as Row).items || []).some((p: Row) => p.status === 'captured' && p.currency === 'INR' && p.amount === c.amount_inr * 100)) await openChange(env, db, c);
    }
  } catch { /* never block the page */ }
}
export async function finalizeOrder(env: Env, db: Db, orderId: string, paymentId?: string | null, lang = 'en'): Promise<Row> {
  const [o] = await db.select('orders', 'id=eq.' + orderId + '&select=*,customers(name,email)');
  if (!o) return { error: 'not_found' };
  if (o.status === 'paid' && !o.sent_at) return resumeDelivery(env, db, o);
  if (o.status !== 'draft' && o.status !== 'expired') return { status: o.status, already: true };   // an order closed as "expired" can still be paid from a checkout left open: that payment must not be lost
  const built = o.plan_json, prof = o.profile;
  // AI step: dish names and tips only. If it fails the rule-based names stay.
  const names = built.days.map((d: Row) => d.meals.map((m: Row) => m.items.map((i: Row) => LB.short(i.name))));
  const ai = await aiNames(env, { days: names, goal: GOAL_TXT[prof.goal], diet: prof.diet, lang });
  let tips: string[] = [];
  if (ai) { ai.days.forEach((ds, di) => ds.forEach((n, mi) => { built.days[di].meals[mi].name = n; })); tips = ai.tips; }
  // Plans with a health condition, allergy or risk flag (tier 'review') always go to a doctor, and the admin is told. Every other plan is sent by the system straight away,
  // but only if it passes the safety checks in agent/guard.ts. A plan that fails a check goes to the admin queue instead of the customer.
  const medical = o.tier === 'review';
  const guard = medical ? { ok: true, problems: [] as string[] } : checkAutoPlan(built, prof, tips);
  const review = medical || !guard.ok;
  const patch = { razorpay_payment_id: paymentId || null, paid_at: new Date().toISOString(), plan_json: built, tips, status: review ? 'in_review' : 'paid' };
  const claimed = await db.update('orders', 'id=eq.' + orderId + '&status=in.(draft,expired)', patch);
  if (!claimed) return { status: 'in_review', already: true };          // the webhook and a page check can arrive together: only one may send the emails
  // A second payment from an account that already has a plan: keep it, but tell the admin so it can be refunded by hand.
  // This runs after the order is claimed, so when two payments are confirmed at the same moment at least one of them sees the other.
  if (o.user_id) {
    try {
      let other: Row[] | undefined;
      for (let t = 0; t < 3 && !other; t++) { try { other = await db.select('orders', 'user_id=eq.' + encodeURIComponent(o.user_id) + '&id=neq.' + orderId + '&status=in.(in_review,paid,approved,sent)&select=id&limit=1'); } catch { /* a blip in the connection: ask again */ } }
      if (other && other.length) {
        await audit(env, 'system', 'duplicate_payment', orderId, { other: other[0].id });
        if (env.DIETITIAN_EMAIL) await sendMail(env, { to: env.DIETITIAN_EMAIL, subject: 'Possible double payment', html: `<p>A customer paid twice (order ${orderId.slice(0, 8)}). Please check Razorpay and decide whether to refund one payment.</p>` });
      }
    } catch { /* never block */ }
  }
  if (review) {
    const link = `<p><a href="${env.SITE_URL || ''}/review.html">Open the review console</a></p>`;
    if (medical) {
      // The doctor does the review. The admin is told so they can follow it.
      if (env.DOCTOR_EMAIL) await sendMail(env, { to: env.DOCTOR_EMAIL, subject: 'Medical-condition plan waiting for your review', html: `<p>A plan for a customer with a health condition is waiting for a doctor (target 24 to 48 hours).</p>${link}` });
      if (env.DIETITIAN_EMAIL) await sendMail(env, { to: env.DIETITIAN_EMAIL, subject: 'FYI: medical plan sent to the doctor', html: `<p>A medical-condition plan is with the doctor for review (target 24 to 48 hours). No action needed unless it becomes overdue.</p>${link}` });
    } else if (env.DIETITIAN_EMAIL) {
      await sendMail(env, { to: env.DIETITIAN_EMAIL, subject: 'Automatic plan held for your check', html: `<p>An automatic plan did not pass a safety check, so it was not sent. Please review it.</p><p>${(guard.problems || []).map(p => esc(p)).join('<br>')}</p>${link}` });
    }
    if (o.customers && o.customers.email) { try { await sendMail(env, { to: o.customers.email, subject: 'We have your payment. Your plan is with our team', html: paidEmail(o.customers.name || 'there', o.tier === 'review', env.SITE_URL) }); } catch { /* never block on email */ } }
    await audit(env, 'system', medical ? 'queued_for_doctor' : 'held_by_safety_check', orderId, { reasons: o.reasons, problems: guard.problems });
    return { status: 'in_review' };
  }
  const sent = await deliver(env, db, { ...o, plan_json: built, tips }, false, '');
  await audit(env, 'system', 'auto_sent', orderId, { emailed: sent });
  return { status: 'sent', emailed: sent };                 // the plan is released to the dashboard even when the email fails (see deliver)
}

// An automatic plan was paid and claimed, but the connection dropped before it was sent. Finish it. The paid_at time works as a short lease, so two callers never both send it.
async function resumeDelivery(env: Env, db: Db, o: Row): Promise<Row> {
  const lease = await db.update('orders', 'id=eq.' + o.id + '&status=eq.paid&sent_at=is.null&paid_at=lt.' + new Date(Date.now() - 120000).toISOString(), { paid_at: new Date().toISOString() });
  if (!lease) return { status: 'paid', already: true };
  const sent = await deliver(env, db, o, false, '');
  await audit(env, 'system', 'auto_sent_resumed', o.id, { emailed: sent });
  return { status: 'sent', emailed: sent, resumed: true };
}
export async function deliver(env: Env, db: Db, o: Row, reviewed: boolean, notes: string): Promise<boolean> {
  const plan = PLANS[o.plan_key] || PLANS.plan;                 // orders from the old three-plan version have other keys
  const t = o.plan_json.targets;
  const GN: Record<string, string> = { loss: 'Healthy weight loss', maintain: 'Healthy living', gain: 'Healthy weight gain', muscle: 'Muscle building' };
  const pdf = planPdf({ goal: GN[o.profile && o.profile.goal] || '', name: o.customers.name, planName: plan.name, days: o.plan_json.days, targets: t, tips: o.tips, reviewerNotes: notes, reviewed, orderRef: String(o.id).slice(0, 8).toUpperCase() });
  const ok = await sendMail(env, { to: o.customers.email, subject: 'Your Love biteee diet plan', html: reviewed ? planEmail(o.customers.name, reviewed, env.SITE_URL) : autoPlanEmail(o.customers.name, env.SITE_URL), pdf });
  // The plan is released to the member's dashboard even if the email fails, so the 7-day change window always starts.
  await db.update('orders', 'id=eq.' + o.id, { status: 'sent', sent_at: new Date().toISOString() });
  return ok;
}

// Recompute every number from the foods table after a reviewer edits grams or removes items.
export function recomputePlan(plan: Row): Row {
  const out = JSON.parse(JSON.stringify(plan));
  out.days.forEach((d: Row) => {
    d.meals.forEach((m: Row) => {
      m.items = (m.items || []).filter((i: Row) => LB.byId[i.id] && Number(i.grams) > 0);
      m.items.forEach((i: Row) => {
        const f = LB.byId[i.id], g = Math.min(600, Math.max(5, Math.round(Number(i.grams) / 5) * 5)), k = g / 100;
        i.grams = g; i.kcal = Math.round(f.k * k); i.p = +(f.p * k).toFixed(1); i.c = +(f.c * k).toFixed(1); i.f = +(f.f * k).toFixed(1); i.cost = Math.round(f.rs * k * 10) / 10;
        if (f.piece) { i.pieces = Math.max(1, Math.round(g / (f.pg as number))); i.pieceName = f.piece; i.grams = i.pieces * (f.pg as number); } else { delete i.pieces; delete i.pieceName; }
      });
      if (typeof m.name === 'string') m.name = m.name.replace(/[<>]/g, '').slice(0, 80);
    });
    const t = { kcal: 0, p: 0, c: 0, f: 0, cost: 0 };
    d.meals.forEach((m: Row) => m.items.forEach((i: Row) => { t.kcal += i.kcal; t.p += i.p; t.c += i.c; t.f += i.f; t.cost += i.cost; }));
    d.totals = { kcal: Math.round(t.kcal), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f), cost: Math.round(t.cost) };
  });
  return out;
}
