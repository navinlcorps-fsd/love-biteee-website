// GET /api/my-plans: the signed-in member's own orders. A plan is only returned once it is released.
import { json } from '@/lib/util';
import { sb, authUser } from '@/lib/sb';
import { reconcileUser } from '@/lib/pipeline';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';
async function get(request: Request, env: Env): Promise<Response> {
  const user = await authUser(env, request); if (!user) return json({ error: 'login' }, 401);
  const db = sb(env); if (!db) return json({ orders: [] });
  await reconcileUser(env, db, user.id);
  const rows = await db.select('orders', 'user_id=eq.' + encodeURIComponent(user.id) + '&select=id,plan_key,amount_inr,status,tier,profile,plan_json,tips,created_at&order=created_at.desc&limit=10');
  const out = (rows || []).filter(o => o.status !== 'draft').map(o => ({ ...o, plan_json: ['paid', 'approved', 'sent'].includes(o.status) ? o.plan_json : null, tips: ['paid', 'approved', 'sent'].includes(o.status) ? o.tips : [] }));
  return json({ orders: out });
}
export const GET = route(get);
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
