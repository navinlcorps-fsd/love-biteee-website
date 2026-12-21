// GET /api/my-plans: the signed-in member's own orders. A plan is only returned once it is released.
import { json } from '../_lib/util.js';
import { sb, authUser } from '../_lib/sb.js';
import { reconcileUser } from '../_lib/pipeline.js';
export async function onRequestGet({ request, env }) {
  const user = await authUser(env, request); if (!user) return json({ error: 'login' }, 401);
  const db = sb(env); if (!db) return json({ orders: [] });
  await reconcileUser(env, db, user.id);
  const rows = await db.select('orders', 'user_id=eq.' + encodeURIComponent(user.id) + '&select=id,plan_key,amount_inr,status,tier,profile,plan_json,tips,created_at&order=created_at.desc&limit=10');
  const out = (rows || []).filter(o => o.status !== 'draft').map(o => ({ ...o, plan_json: ['paid', 'approved', 'sent'].includes(o.status) ? o.plan_json : null, tips: ['paid', 'approved', 'sent'].includes(o.status) ? o.tips : [] }));
  return json({ orders: out });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
