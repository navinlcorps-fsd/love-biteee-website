// GET /api/account: the signed-in member's orders, change requests and progress.
// POST /api/account: { action: 'report' | 'change' | 'log' }.
import { json, sameOrigin, clean, clientIp, fetchT } from '@/lib/util';
import { sb, authUser, allow, audit, type Row } from '@/lib/sb';
import { getPrices } from '@/lib/cms';
import { reconcileUser, reconcileChanges } from '@/lib/pipeline';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';

const RELEASED = ['paid', 'approved', 'sent'];
const DAY = 86400000;
const addMonths = (d: string | number | Date, n: number) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };

async function get(request: Request, env: Env): Promise<Response> {
  const CHANGE_PRICE = (await getPrices(env)).change;
  const user = await authUser(env, request); if (!user) return json({ error: 'login' }, 401);
  const db = sb(env); if (!db) return json({ orders: [], requests: [], logs: [], price: CHANGE_PRICE });
  // Link plans bought with the same email before the account existed. Only for a confirmed email, so nobody can claim someone else's plan.
  if (user.confirmed) {
    const cs = await db.select('customers', 'email=eq.' + encodeURIComponent(user.email) + '&select=id');
    for (const c of cs || []) { try { await db.update('orders', 'customer_id=eq.' + c.id + '&user_id=is.null', { user_id: user.id }); } catch { /* ignore */ } }
  }
  await reconcileUser(env, db, user.id); await reconcileChanges(env, db, user.id);
  const uid = encodeURIComponent(user.id);
  const rows = await db.select('orders', 'user_id=eq.' + uid + '&status=neq.draft&select=id,plan_key,amount_inr,status,tier,profile,plan_json,tips,created_at,sent_at&order=created_at.desc&limit=10');
  const orders = (rows || []).map(o => ({ ...o, plan_json: RELEASED.includes(o.status) ? o.plan_json : null, tips: RELEASED.includes(o.status) ? o.tips : null,
    free_until: o.sent_at ? new Date(+new Date(o.sent_at) + 7 * DAY).toISOString() : null, valid_until: o.sent_at ? addMonths(o.sent_at, 3).toISOString() : null }));
  const requests = await db.select('change_requests', 'user_id=eq.' + uid + '&select=id,order_id,kind,message,amount_inr,status,created_at,done_at&order=created_at.desc&limit=20');
  const logs = await db.select('progress_logs', 'user_id=eq.' + uid + '&select=day,weight_kg,followed_pct,note&order=day.desc&limit=60');
  return json({ email: user.email, orders, requests: requests || [], logs: logs || [], price: CHANGE_PRICE });
}

async function post(request: Request, env: Env): Promise<Response> {
  const CHANGE_PRICE = (await getPrices(env)).change;
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const user = await authUser(env, request); if (!user) return json({ error: 'login' }, 401);
  const db = sb(env); if (!db) return json({ error: 'offline' }, 503);
  if (!(await allow(env, 'acct:' + user.id, 30, 600))) return json({ error: 'slow_down' }, 429);
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return json({ error: 'bad_json' }, 400);
  const uid = encodeURIComponent(user.id);

  // Delete my account: personal and health details are removed now; payment records stay without health details, as the law requires.
  if (b.action === 'delete_account') {
    if (b.confirm !== true) return json({ error: 'confirm' }, 400);
    const mine = await db.select('orders', 'user_id=eq.' + uid + '&select=id,status,customer_id');
    if ((mine || []).some(o => o.status === 'in_review')) return json({ error: 'in_review' }, 409);   // a plan is being prepared for them: do not drop it
    for (const cid of [...new Set((mine || []).map(o => o.customer_id))]) await db.update('customers', 'id=eq.' + cid, { name: 'Deleted user', phone: '9000000000', email: 'deleted-' + cid + '@deleted.invalid' });
    if (mine && mine.length) await db.update('orders', 'user_id=eq.' + uid, { profile: {}, plan_json: null, tips: null, reviewer_notes: null, reasons: [] });
    await db.remove('customer_reviews', 'user_id=eq.' + uid);
    await db.remove('change_requests', 'user_id=eq.' + uid);
    await db.remove('progress_logs', 'user_id=eq.' + uid);
    const r = await fetchT((env.SUPABASE_URL as string).replace(/\/$/, '') + '/auth/v1/admin/users/' + user.id, { method: 'DELETE', headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY as string, authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY } }, 15000);
    await audit(env, 'system', 'account_deleted', user.id, { ok: r.ok });
    return r.ok ? json({ ok: true }) : json({ error: 'server' }, 500);
  }

  if (b.action === 'log') {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(b.day || '') ? b.day : new Date().toISOString().slice(0, 10);
    const w = b.weight_kg === '' || b.weight_kg == null ? null : Number(b.weight_kg);
    const f = b.followed_pct === '' || b.followed_pct == null ? null : Math.round(Number(b.followed_pct));
    if ((w != null && !(w >= 25 && w <= 300)) || (f != null && !(f >= 0 && f <= 100))) return json({ error: 'bad_value' }, 400);
    const row = { weight_kg: w, followed_pct: f, note: clean(b.note, 200) };
    const ex = await db.select('progress_logs', 'user_id=eq.' + uid + '&day=eq.' + day + '&select=id');
    if (ex && ex[0]) await db.update('progress_logs', 'id=eq.' + ex[0].id, row);
    else await db.insert('progress_logs', { user_id: user.id, day, ...row });
    return json({ ok: true });
  }

  const orderId = String(b.order_id || ''); if (!/^[0-9a-f-]{36}$/.test(orderId)) return json({ error: 'bad_id' }, 400);
  const [o] = await db.select('orders', 'id=eq.' + orderId + '&user_id=eq.' + uid + '&select=id,status,sent_at,tier');
  if (!o) return json({ error: 'not_found' }, 404);
  const message = typeof b.message === 'string' ? clean(b.message, 800) : '';
  if (message.length < 5) return json({ error: 'message' }, 400);
  if (o.status !== 'sent' || !o.sent_at) return json({ error: 'not_sent' }, 409);
  // Idempotency key: the browser sends one fixed key for one request. The same key again means "the same request", so it gets the same answer
  // (the same payment, or "already sent") and never a second request or a second payment.
  const idem = typeof b.idem === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(b.idem) ? b.idem : '';
  const payNow = (r: Row) => json({ mode: 'live', id: r.id, keyId: env.RAZORPAY_KEY_ID, razorpayOrderId: r.razorpay_order_id, amount: CHANGE_PRICE * 100 });
  const BUSY_MS = 60000;               // a request still being set up this recently belongs to another tap in flight: never delete it
  const existing = async (): Promise<Response | null> => {
    if (idem) {
      try {
        const [seen] = await db.select('change_requests', 'user_id=eq.' + uid + '&idem_key=eq.' + encodeURIComponent(idem) + '&select=id,status,kind,razorpay_order_id&limit=1');
        if (seen) {
          if (seen.status === 'awaiting_payment') return seen.razorpay_order_id && env.RAZORPAY_KEY_ID ? payNow(seen) : json({ error: 'busy' }, 409);
          return json(seen.kind === 'report' ? { ok: true, id: seen.id, free: true, repeat: true } : { mode: 'paid', id: seen.id, repeat: true });
        }
      } catch { /* the column may not exist yet: the other checks still apply */ }
    }
    const open = await db.select('change_requests', 'order_id=eq.' + orderId + '&status=in.(open,awaiting_payment)&select=id,status,razorpay_order_id,created_at');
    // Someone who closed the 99 payment window comes back to the same payment, instead of being blocked for good.
    const unpaid = (open || []).find(r => r.status === 'awaiting_payment' && r.razorpay_order_id);
    if (unpaid && b.action === 'change' && env.RAZORPAY_KEY_ID) return payNow(unpaid);
    // An unpaid request whose payment never started can be dropped safely once it is old; a fresh one is another tap still being set up.
    for (const r of open || []) if (r.status === 'awaiting_payment' && !r.razorpay_order_id) {
      if (Date.now() - +new Date(r.created_at) < BUSY_MS) { if (b.action === 'change') return json({ error: 'busy' }, 409); continue; }
      await db.remove('change_requests', 'id=eq.' + r.id);
    }
    if ((open || []).some(r => r.status === 'open')) return json({ error: 'already_open' }, 409);
    return null;
  };
  const decided = await existing(); if (decided) return decided;
  const inWindow = Date.now() <= +new Date(o.sent_at) + 7 * DAY;
  if (b.action === 'report' && !inWindow) return json({ error: 'window_closed', price: CHANGE_PRICE }, 409);   // after 7 days a change costs 99
  if (b.action !== 'report' && b.action !== 'change') return json({ error: 'bad_action' }, 400);

  // The database allows one unfinished request per plan and one per key, so two taps at once cannot both get in: the loser is told what the winner made.
  const make = async (row: Row): Promise<Row | null> => {
    try { return await db.insert('change_requests', idem ? { ...row, idem_key: idem } : row); }
    catch (e) {
      const m = String((e as Error).message || e);
      if (/supabase 409/.test(m)) return null;
      if (idem && /idem_key/.test(m)) return db.insert('change_requests', row);
      throw e;
    }
  };
  if (b.action === 'report') {
    const r = await make({ order_id: orderId, user_id: user.id, kind: 'report', message, amount_inr: 0, status: 'open' });
    if (!r) return (await existing()) || json({ error: 'busy' }, 409);
    await audit(env, user.email, 'report_filed', orderId, {});
    return json({ ok: true, id: r.id, free: true });
  }
  const kind = b.kind === 'new_plan' ? 'new_plan' : 'paid_change';
  const r = await make({ order_id: orderId, user_id: user.id, kind, message, amount_inr: CHANGE_PRICE, status: 'awaiting_payment' });
  if (!r) return (await existing()) || json({ error: 'busy' }, 409);
  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
    const giveUp = async () => { try { await db.remove('change_requests', 'id=eq.' + r.id + '&status=eq.awaiting_payment&razorpay_order_id=is.null'); } catch { /* it is dropped later */ } return json({ error: 'payment_unavailable' }, 502); };
    try {
      const rz = await fetchT('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET), 'content-type': 'application/json' }, body: JSON.stringify({ amount: CHANGE_PRICE * 100, currency: 'INR', receipt: 'chg-' + r.id.slice(0, 8), notes: { change_request_id: r.id } }) }, 10000);
      if (!rz.ok) return await giveUp();
      const ro = await rz.json();
      await db.update('change_requests', 'id=eq.' + r.id, { razorpay_order_id: ro.id });
      return payNow({ id: r.id, razorpay_order_id: ro.id });
    } catch { return await giveUp(); }
  }
  await db.update('change_requests', 'id=eq.' + r.id, { status: 'open' });          // demo: no payment keys yet
  return json({ mode: 'demo', id: r.id });
}
export const GET = route(get);
export const POST = route(post);
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
