// POST /api/razorpay-webhook: the signature is checked before anything else. Payment is only trusted from here.
import { json, hmacHex, safeEqual } from '../_lib/util.js';
import { sb, audit } from '../_lib/sb.js';
import { finalizeOrder, openChange } from '../_lib/pipeline.js';

export async function onRequestPost({ request, env }) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return json({ error: 'not_configured' }, 503);
  const raw = await request.text();
  const sig = request.headers.get('x-razorpay-signature') || '';
  const expected = await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, raw);
  if (!safeEqual(sig, expected)) return json({ error: 'bad_signature' }, 401);
  let ev; try { ev = JSON.parse(raw); } catch { return json({ error: 'bad_json' }, 400); }
  if (!['payment.captured', 'order.paid'].includes(ev.event)) return json({ ok: true, ignored: true });
  const pay = ev.payload && ev.payload.payment && ev.payload.payment.entity;
  if (!pay || !pay.order_id) return json({ error: 'bad_payload' }, 400);
  const db = sb(env); if (!db) return json({ error: 'offline' }, 503);
  const [o] = await db.select('orders', 'razorpay_order_id=eq.' + encodeURIComponent(pay.order_id) + '&select=id,amount_inr,status');
  if (!o) {                                                        // a 99 change request?
    const [c] = await db.select('change_requests', 'razorpay_order_id=eq.' + encodeURIComponent(pay.order_id) + '&select=id,amount_inr,status,orders(customers(name,email))');
    if (!c) return json({ ok: true, unknown: true });
    if (pay.currency !== 'INR' || pay.amount !== c.amount_inr * 100) { await audit(env, 'system', 'amount_mismatch', c.id, { paid: pay.amount }); return json({ error: 'amount_mismatch' }, 400); }
    await openChange(env, db, c);
    return json({ ok: true, change: true });
  }
  // The amount paid must match what we charged.
  if (pay.currency !== 'INR' || pay.amount !== o.amount_inr * 100) { await audit(env, 'system', 'amount_mismatch', o.id, { paid: pay.amount }); return json({ error: 'amount_mismatch' }, 400); }
  const r = await finalizeOrder(env, db, o.id, pay.id);
  return json({ ok: true, status: r.status });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
