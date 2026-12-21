// Doctor and admin console API. Doctors see medical-condition plans only; admins see everything. Either can edit.
import { json, sameOrigin, clean } from '@/lib/util';
import { sb, sbx, userFromJwt, audit, type Row } from '@/lib/sb';
import { deliver, recomputePlan } from '@/lib/pipeline';
import { sendMail, holdEmail } from '@/lib/mail';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';

async function who(request: Request, env: Env) {
  const jwt = (request.headers.get('authorization') || '').replace(/^Bearer /i, '');
  const u = await userFromJwt(env, jwt);
  return u && ['dietitian', 'doctor', 'admin'].includes(u.role) ? u : null;
}
const canSee = (u: { role: string }, tier: string) => u.role === 'admin' || tier === 'review';

async function get(request: Request, env: Env): Promise<Response> {
  const u = await who(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  const db = sbx(env);
  const items = (await db.select('orders', 'status=eq.in_review&select=id,plan_key,tier,reasons,profile,plan_json,tips,created_at,paid_at,reviewer_notes,customers(name)&order=created_at.asc&limit=100')).filter(o => canSee(u, o.tier));
  const changes = (await db.select('change_requests', 'status=eq.open&select=id,kind,message,created_at,orders(id,tier,profile,plan_json,tips,customers(name))&order=created_at.asc&limit=100')).filter(c => c.orders && canSee(u, c.orders.tier));
  return json({ role: u.role, items, changes });
}

async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const u = await who(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const id = String(b.id || ''); if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: 'bad_id' }, 400);
  const notes = clean(b.notes, 600);
  const db = sbx(env);
  const isChange = b.target === 'change';
  let order, cr = null;
  if (isChange) {
    [cr] = await db.select('change_requests', 'id=eq.' + id + '&status=eq.open&select=id,order_id');
    if (!cr) return json({ error: 'not_found' }, 404);
    [order] = await db.select('orders', 'id=eq.' + cr.order_id + '&select=*,customers(name,email)');
  } else {
    [order] = await db.select('orders', 'id=eq.' + id + '&status=eq.in_review&select=*,customers(name,email)');
  }
  if (!order) return json({ error: 'not_found' }, 404);
  if (!canSee(u, order.tier)) return json({ error: 'forbidden' }, 403);
  // A medical-condition plan is approved and edited by a doctor. Others can see it and reject it, but not edit or send it.
  const notDoctor = order.tier === 'review' && u.role !== 'doctor';
  if (notDoctor && b.action !== 'reject') return json({ error: 'doctor_only' }, 403);

  let plan = order.plan_json;
  if (!notDoctor && b.plan_json && Array.isArray(b.plan_json.days) && b.plan_json.days.length === plan.days.length) {
    // Only item grams, names and removals are accepted. Numbers are recomputed here, never trusted from the browser.
    const merged = JSON.parse(JSON.stringify(plan));
    merged.days.forEach((d: Row, di: number) => d.meals.forEach((m: Row, mi: number) => {
      const src = b.plan_json.days[di] && b.plan_json.days[di].meals && b.plan_json.days[di].meals[mi]; if (!src) return;
      if (typeof src.name === 'string') m.name = src.name;
      const gm = new Map((src.items || []).map((i: Row) => [Number(i.id), Number(i.grams)]));
      m.items = m.items.filter((i: Row) => gm.has(Number(i.id))).map((i: Row) => ({ ...i, grams: gm.get(Number(i.id)) }));
    }));
    plan = recomputePlan(merged);
    await db.update('orders', 'id=eq.' + order.id, { plan_json: plan, reviewer_notes: notes || order.reviewer_notes || null });
    await audit(env, u.email, 'plan_edited', order.id, { role: u.role });
  }
  if (b.action === 'save') return json({ ok: true });

  if (b.action === 'reject') {
    if (isChange) await db.update('change_requests', 'id=eq.' + id, { status: 'rejected', reviewer_notes: notes, done_at: new Date().toISOString() });
    else { const done = await db.update('orders', 'id=eq.' + id + '&status=eq.in_review', { status: 'failed', reviewer_notes: notes, reviewed_by: u.id }); if (!done) return json({ error: 'already_done' }, 409); }
    // The customer has paid: never leave them in silence.
    if (order.customers && order.customers.email) { try { await sendMail(env, { to: order.customers.email, subject: 'An update on your Love biteee plan', html: holdEmail(order.customers.name || 'there', notes, env.SITE_URL) }); } catch { /* never block */ } }
    await audit(env, u.email, 'review_rejected', id, {});
    return json({ ok: true });
  }
  if (b.action === 'approve') {
    // Claim first, so two reviewers pressing Approve together cannot send the plan twice.
    const claim = isChange ? await db.update('change_requests', 'id=eq.' + id + '&status=eq.open', { status: 'done', reviewer_notes: notes, done_at: new Date().toISOString() }) : await db.update('orders', 'id=eq.' + id + '&status=eq.in_review', { status: 'approved', reviewer_notes: notes, reviewed_by: u.id });
    if (!claim) return json({ error: 'already_done' }, 409);
    let sent = false;
    try { sent = await deliver(env, db, { ...order, plan_json: plan }, true, notes); }
    catch {
      // Never leave a plan stuck as approved but unsent: put it back in the queue so it can be approved again.
      if (isChange) await db.update('change_requests', 'id=eq.' + id, { status: 'open' }); else await db.update('orders', 'id=eq.' + id, { status: 'in_review' });
      await audit(env, u.email, 'approve_failed', id, {});
      return json({ error: 'deliver_failed' }, 502);
    }
    // A changed plan restarts the 7-day window from now.
    if (isChange && sent) await db.update('orders', 'id=eq.' + order.id, { sent_at: new Date().toISOString() });
    await audit(env, u.email, isChange ? 'change_done' : 'review_approved', id, { emailed: sent });
    return json({ ok: true, emailed: sent });
  }
  return json({ error: 'bad_action' }, 400);
}
export const GET = route(get);
export const POST = route(post);
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
