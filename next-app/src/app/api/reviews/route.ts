// Customer reviews. GET is public and returns approved reviews only.
// POST (signed-in member): one review per released order, held as "pending" until a reviewer approves it.
// POST with action=moderate (dietitian or admin): approve or reject. GET ?pending=1 lists the queue for reviewers.
import { json, sameOrigin, clean } from '@/lib/util';
import { sb, authUser, userFromJwt, audit, allow, type Row } from '@/lib/sb';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';

const bearer = (request: Request) => (request.headers.get('authorization') || '').replace(/^Bearer /i, '');
const reviewer = async (request: Request, env: Env) => { const u = await userFromJwt(env, bearer(request)); return u && ['dietitian', 'doctor', 'admin'].includes(u.role) ? u : null; };

async function get(request: Request, env: Env): Promise<Response> {
  const db = sb(env); if (!db) return json({ count: 0, average: null, items: [] });
  const url = new URL(request.url);
  if (url.searchParams.get('pending')) {
    if (!(await reviewer(request, env))) return json({ error: 'unauthorized' }, 401);
    return json({ items: await db.select('customer_reviews', 'status=eq.pending&select=id,display_name,city,rating,body,created_at&order=created_at.asc&limit=50') });
  }
  const rows = await db.select('customer_reviews', 'status=eq.approved&select=display_name,city,rating,body,created_at&order=created_at.desc&limit=200');
  const count = rows.length;
  const average = count ? Math.round(rows.reduce((s, r) => s + r.rating, 0) / count * 10) / 10 : null;
  const r = json({ count, average, items: rows.slice(0, 12) });
  r.headers.set('cache-control', 'public, max-age=300');
  return r;
}

async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const db = sb(env); if (!db) return json({ error: 'not_configured' }, 503);

  if (b.action === 'moderate') {
    const u = await reviewer(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
    const id = String(b.id || ''); if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: 'bad_id' }, 400);
    const status = b.decision === 'approve' ? 'approved' : b.decision === 'reject' ? 'rejected' : null; if (!status) return json({ error: 'bad_decision' }, 400);
    await db.update('customer_reviews', 'id=eq.' + id, { status, moderated_by: u.id });
    await audit(env, u.email, 'review_' + status, id, {});
    return json({ ok: true });
  }

  const user = await authUser(env, request); if (!user) return json({ error: 'login' }, 401);
  if (!(await allow(env, 'rv:' + user.id, 5, 3600))) return json({ error: 'slow_down' }, 429);
  const orderId = String(b.orderId || ''); if (!/^[0-9a-f-]{36}$/.test(orderId)) return json({ error: 'bad_order' }, 400);
  const rating = Number(b.rating), body = clean(b.body, 400), name = clean(b.name, 40), city = clean(b.city, 40);
  if (!(rating >= 1 && rating <= 5 && Number.isInteger(rating))) return json({ error: 'bad_rating' }, 400);
  if (body.length < 10) return json({ error: 'too_short' }, 400);
  if (!name) return json({ error: 'name_required' }, 400);
  if (b.consent !== true) return json({ error: 'consent_required' }, 400);
  const [o] = await db.select('orders', 'id=eq.' + orderId + '&user_id=eq.' + encodeURIComponent(user.id) + '&status=in.(paid,approved,sent)&select=id');
  if (!o) return json({ error: 'no_plan' }, 403);
  try { await db.insert('customer_reviews', { order_id: orderId, user_id: user.id, display_name: name, city: city || null, rating, body, consent_public: true }); }
  catch (e) { return json({ error: /duplicate|23505/.test(String((e as Error).message)) ? 'already_reviewed' : 'failed' }, /duplicate|23505/.test(String((e as Error).message)) ? 409 : 500); }
  return json({ ok: true, status: 'pending' });
}
export const GET = route(get);
export const POST = route(post);
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
