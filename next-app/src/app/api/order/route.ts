// POST /api/order: validates everything again, stores the order and starts payment.
import { json, sameOrigin, clientIp, turnstileOk, fetchT } from '@/lib/util';
import { sb, allow, authUser, type Row } from '@/lib/sb';
import { validateProfile, createOrder, finalizeOrder, reconcileUser, reuseDraft, closeStaleDrafts, type ValidProfile } from '@/lib/pipeline';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';

async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const db = sb(env);
  if (!db) return json({ mode: 'offline' });                      // no database yet: the page falls back to the demo flow
  const user = await authUser(env, request);
  if (!user) return json({ error: 'login' }, 401);                 // plans are built inside a member account
  const ip = clientIp(request);
  // One plan per account: if a paid plan already exists, never charge again. Changes are made from the account page.
  await reconcileUser(env, db, user.id);                            // a payment that was taken but not yet confirmed counts too
  // If this check cannot be made, stop: opening a payment for someone who may already have a plan is worse than asking them to press Pay again.
  const hasPlan = async (): Promise<boolean> => { const have = await db.select('orders', 'user_id=eq.' + encodeURIComponent(user.id) + '&status=in.(in_review,paid,approved,sent,failed)&select=id&limit=1'); return !!(have && have.length); };
  try { if (await hasPlan()) return json({ error: 'has_plan' }, 409); } catch { return json({ error: 'busy' }, 503); }
  if (!(await allow(env, 'order:' + ip, 6, 600))) return json({ error: 'slow_down' }, 429);
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return json({ error: 'bad_json' }, 400);
  if (b.consent !== true) return json({ error: 'consent' }, 400);
  // Idempotency key: the browser sends one fixed key for one checkout. The same key again means "the same order", so it gets the same payment back.
  // It is checked before the captcha, because a captcha token works only once and a retry would otherwise fail.
  const idem = typeof b.idem === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(b.idem) ? b.idem : '';
  if (idem && env.RAZORPAY_KEY_ID) {
    try {
      const [seen] = await db.select('orders', 'user_id=eq.' + encodeURIComponent(user.id) + '&idem_key=eq.' + encodeURIComponent(idem) + '&select=id,status,razorpay_order_id,amount_inr,tier&limit=1');
      if (seen && seen.status === 'draft' && seen.razorpay_order_id) return json({ mode: 'live', orderId: seen.id, keyId: env.RAZORPAY_KEY_ID, razorpayOrderId: seen.razorpay_order_id, amount: seen.amount_inr * 100, tier: seen.tier, repeat: true });
      if (seen) return json({ error: 'has_plan' }, 409);
    } catch { /* the column may not exist yet: the other checks still apply */ }
  }
  if (!(await turnstileOk(env, b.turnstile, ip))) return json({ error: 'captcha' }, 400);
  const v = validateProfile({ ...(b.profile || {}), email: user.email }); if (v.error) return json({ error: v.error }, 400);
  const planKey = String(b.plan || '');
  try { await closeStaleDrafts(db, user.id); } catch { /* never block */ }
  // Already started paying? Hand back the same payment instead of opening a second one.
  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
    try { const d = await reuseDraft(env, db, v.p as ValidProfile, planKey, user.id); if (d) return json({ mode: 'live', orderId: d.id, keyId: env.RAZORPAY_KEY_ID, razorpayOrderId: d.razorpay_order_id, amount: d.amount_inr * 100, tier: d.tier }); } catch { /* fall through and make a new order */ }
  }
  let made;
  try { made = await createOrder(env, db, v.p as ValidProfile, planKey, user.id); } catch (e) {
    // Two requests at once: the database allows only one unpaid order per member. Use the one that won.
    try { const d = await reuseDraft(env, db, v.p as ValidProfile, planKey, user.id); if (d && env.RAZORPAY_KEY_ID) return json({ mode: 'live', orderId: d.id, keyId: env.RAZORPAY_KEY_ID, razorpayOrderId: d.razorpay_order_id, amount: d.amount_inr * 100, tier: d.tier }); } catch { /* fall through */ }
    return json({ error: 'busy' }, 409);
  }
  if (made.error) return json({ error: made.error, reasons: made.reasons }, made.error === 'needs_plus' ? 409 : 400);
  const order = made.order;

  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
    try {
      const r = await fetchT('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET), 'content-type': 'application/json' }, body: JSON.stringify({ amount: made.price * 100, currency: 'INR', receipt: order.id.slice(0, 40), notes: { order_id: order.id } }) }, 10000);
      if (!r.ok) return json({ error: 'payment_unavailable' }, 502);
      const ro = await r.json();
      await db.update('orders', 'id=eq.' + order.id, { razorpay_order_id: ro.id });
      if (idem) { try { await db.update('orders', 'id=eq.' + order.id, { idem_key: idem }); } catch { /* column not added yet */ } }
      // Another tab may have been paid while this payment was being opened. Look again before handing it out, and close this one if so.
      let paidMeanwhile = false; try { paidMeanwhile = await hasPlan(); } catch { paidMeanwhile = true; }
      if (paidMeanwhile) { try { await db.update('orders', 'id=eq.' + order.id + '&status=eq.draft', { status: 'expired' }); } catch { /* closed later */ } return json({ error: 'has_plan' }, 409); }
      return json({ mode: 'live', orderId: order.id, keyId: env.RAZORPAY_KEY_ID, razorpayOrderId: ro.id, amount: made.price * 100, tier: made.tier });
    } catch { return json({ error: 'payment_unavailable' }, 502); }
  }
  // No payment keys yet: record the order and run the rest of the pipeline as if payment succeeded.
  const res = await finalizeOrder(env, db, order.id, 'demo-' + order.id.slice(0, 8), b.lang === 'ta' ? 'ta' : 'en');
  return json({ mode: 'demo', orderId: order.id, status: res.status, tier: made.tier });
}
export const POST = route(post);
export const GET = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
