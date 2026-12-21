import { json } from '../_lib/util.js';
import { sb } from '../_lib/sb.js';
import { reconcileOrder } from '../_lib/pipeline.js';
export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: 'bad_id' }, 400);
  const db = sb(env); if (!db) return json({ error: 'offline' }, 503);
  let [o] = await db.select('orders', 'id=eq.' + id + '&select=id,status,tier,razorpay_order_id,amount_inr');
  if (o && o.status === 'draft') o.status = await reconcileOrder(env, db, o);
  return o ? json({ status: o.status, tier: o.tier }) : json({ error: 'not_found' }, 404);
}
