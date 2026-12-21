// POST /api/order: validates everything again, stores the order and starts payment.
import { json, sameOrigin, clientIp, turnstileOk, fetchT } from '../_lib/util.js';
import { sb, allow, authUser } from '../_lib/sb.js';
import { PLANS } from '../_lib/engine.js';
import { validateProfile, createOrder, finalizeOrder, reconcileUser } from '../_lib/pipeline.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const db = sb(env);
  if (!db) return json({ mode: 'offline' });                      // no database yet: the page falls back to the demo flow
  const user = await authUser(env, request);
  if (!user) return json({ error: 'login' }, 401);                 // plans are built inside a member account
  const ip = clientIp(request);
  // One plan per account: if a paid plan already exists, never charge again. Changes are made from the account page.
  await reconcileUser(env, db, user.id);                            // a payment that was taken but not yet confirmed counts too
  try { const have = await db.select('orders', 'user_id=eq.' + encodeURIComponent(user.id) + '&status=in.(in_review,paid,approved,sent,failed)&select=id&limit=1'); if (have && have.length) return json({ error: 'has_plan' }, 409); } catch { /* fall through; the webhook still guards the payment */ }
  if (!(await allow(env, 'order:' + ip, 6, 600))) return json({ error: 'slow_down' }, 429);
  let b; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  if (b.consent !== true) return json({ error: 'consent' }, 400);
  if (!(await turnstileOk(env, b.turnstile, ip))) return json({ error: 'captcha' }, 400);
  const v = validateProfile({ ...(b.profile || {}), email: user.email }); if (v.error) return json({ error: v.error }, 400);
  const planKey = String(b.plan || '');
  let made;
  try { made = await createOrder(env, db, v.p, planKey, user.id); } catch (e) { return json({ error: 'server' }, 500); }
  if (made.error) return json({ error: made.error, reasons: made.reasons }, made.error === 'needs_plus' ? 409 : 400);
  const order = made.order, plan = PLANS[planKey];

  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
    try {
      const r = await fetchT('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET), 'content-type': 'application/json' }, body: JSON.stringify({ amount: made.price * 100, currency: 'INR', receipt: order.id.slice(0, 40), notes: { order_id: order.id } }) }, 10000);
      if (!r.ok) return json({ error: 'payment_unavailable' }, 502);
      const ro = await r.json();
      await db.update('orders', 'id=eq.' + order.id, { razorpay_order_id: ro.id });
      return json({ mode: 'live', orderId: order.id, keyId: env.RAZORPAY_KEY_ID, razorpayOrderId: ro.id, amount: made.price * 100, tier: made.tier });
    } catch { return json({ error: 'payment_unavailable' }, 502); }
  }
  // No payment keys yet: record the order and run the rest of the pipeline as if payment succeeded.
  const res = await finalizeOrder(env, db, order.id, 'demo-' + order.id.slice(0, 8), b.lang === 'ta' ? 'ta' : 'en');
  return json({ mode: 'demo', orderId: order.id, status: res.status, tier: made.tier });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
