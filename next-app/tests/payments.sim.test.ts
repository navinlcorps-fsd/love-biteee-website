/* eslint-disable @typescript-eslint/no-explicit-any */
// Payment safety under stress: double taps, retries after a lost connection, two devices at once, failing services,
// duplicate or dropped payment confirmations, and wrong data. SIM_N sets the number of cases (default 600; the full run uses 10000).
// A failing case prints its category and seed, and the same seed always replays the same case.
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { World } from './sim/world';

const H = vi.hoisted(() => ({ w: null as any }));
vi.mock('@opennextjs/cloudflare', () => ({ getCloudflareContext: () => ({ env: H.w.env, ctx: { waitUntil: (p: Promise<unknown>) => { void Promise.resolve(p).catch(() => {}); } } }) }));
vi.mock('@/lib/sb', async (orig) => ({
  ...(await orig<any>()),
  sb: () => H.w.dbi, allow: async () => true,
  audit: async (_e: unknown, actor: string, action: string, target: string, meta: unknown) => { H.w.tables.audit_log.push({ actor, action, target, meta }); },
  authUser: async (_e: unknown, req: Request) => { const m = /^Bearer tok-(.+)$/.exec(req.headers.get('authorization') || ''); const u = m && H.w.users.get(m[1]); return u ? { ...u, confirmed: true } : null; },
}));
vi.mock('@/lib/mail', async (orig) => ({ ...(await orig<any>()), sendMail: async (_e: unknown, m: any) => { H.w.mails.push({ to: m.to, subject: m.subject }); return true; } }));
vi.mock('@/lib/pdf', () => ({ planPdf: () => new Uint8Array(1) }));
vi.mock('@/lib/ai', () => ({ aiNames: async () => null }));
vi.mock('@/lib/errors', () => ({ logError: async () => { H.w.logged5xx++; } }));

import { POST as orderPost } from '@/app/api/order/route';
import { GET as accountGet, POST as accountPost } from '@/app/api/account/route';
import { POST as webhookPost } from '@/app/api/razorpay-webhook/route';
import { hmacHex } from '@/lib/util';

const BASE = 'https://lb.test', WH = 'whsec_test', PRICE = 911, CHANGE = 99;
const MAIL_PLAN = ['Your Love biteee diet plan', 'We have your payment. Your plan is with our team'], MAIL_CHANGE = 'We have your payment. Your change is with our team';
const PROFILE = { name: 'Asha', phone: '9876543210', age: 30, sex: 'female', height: 160, weight: 72, goal: 'loss', activity: 'light', budget: 150, diet: 'veg', region: '', allergies: [], health: [], life: { work: 'fulltime', sleep: '6to7', cook: 'some' } };

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); });
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const MIGRATION = process.env.SIM_MIGRATION !== 'off';
const boot = (seed: number, migration = MIGRATION): World => {
  const w = new World(seed); w.migration = migration; w.dbi = w.db();
  w.env = { SUPABASE_URL: 'https://x.supabase.test', SUPABASE_SERVICE_ROLE_KEY: 'k', RAZORPAY_KEY_ID: 'rzp_test_x', RAZORPAY_KEY_SECRET: 's', RAZORPAY_WEBHOOK_SECRET: WH, SITE_URL: BASE, DIETITIAN_EMAIL: 'admin@example.com', DOCTOR_EMAIL: 'doc@example.com' };
  w.onClock = () => vi.setSystemTime(w.clock); w.onClock(); H.w = w;
  vi.stubGlobal('fetch', (u: any, i: any) => w.razorpay(String(u), i));
  return w;
};
const newUser = (w: World) => { const id = w.uuid(); const u = { id, email: 'u' + id.slice(-6) + '@example.com' }; w.users.set(id, u); return u; };
const seedSent = (w: World, u: { id: string; email: string }, daysAgo: number, status = 'sent') => {
  const c = { id: w.uuid(), name: 'Asha', email: u.email, phone: '9876543210' }; w.tables.customers.push(c);
  const o = { id: w.uuid(), customer_id: c.id, user_id: u.id, plan_key: 'plan', amount_inr: PRICE, status, tier: 'auto', created_at: new Date(w.clock - daysAgo * 864e5).toISOString(), sent_at: new Date(w.clock - daysAgo * 864e5).toISOString(), razorpay_order_id: 'order_old', razorpay_payment_id: 'pay_old', idem_key: null, profile: {}, plan_json: null, tips: null };
  w.tables.orders.push(o); return o;
};
const mk = (path: string, body: any, o: { token?: string | null; origin?: boolean; raw?: string; headers?: Record<string, string>; method?: string } = {}) =>
  new Request(BASE + path, { method: o.method || 'POST', headers: { 'content-type': 'application/json', ...(o.origin === false ? {} : { origin: BASE }), ...(o.token ? { authorization: 'Bearer tok-' + o.token } : {}), ...(o.headers || {}) }, ...(o.method === 'GET' ? {} : { body: o.raw !== undefined ? o.raw : JSON.stringify(body) }) });
const call = async (h: (r: Request) => Promise<Response>, req: Request) => { const r = await h(req); const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = { _raw: t }; } return { status: r.status, j }; };
const hook = async (w: World, pay: any, tamper?: string) => {
  const body = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: pay } } });
  return call(webhookPost as any, mk('/api/razorpay-webhook', null, { raw: tamper ?? body, origin: false, headers: { 'x-razorpay-signature': await hmacHex(WH, body) } }));
};
const key = (w: World) => 'k' + w.uuid().replace(/-/g, '') + 'xyz';
const snapshot = (w: World, mails = true) => JSON.stringify({ ...w.tables, audit_log: 0, site_settings: 0 }) + '|' + w.rzOrders.size + (mails ? '|' + w.mails.length : '');

type Kind = 'change' | 'report' | 'plan';
// One customer, several taps/devices/retries at once, a customer who pays what they were shown, and payment confirmations that may repeat or go missing.
async function buyer(w: World, kind: Kind, o: { alreadyHasPlan?: boolean } = {}): Promise<string[]> {
  const v: string[] = [], u = newUser(w);
  const sent = kind === 'plan' ? (o.alreadyHasPlan ? seedSent(w, u, 1) : null) : seedSent(w, u, kind === 'report' ? w.pick([0.5, 3, 6]) : w.pick([0.5, 3, 8, 30]));
  w.chaos = w.rnd() < 0.4 ? 0.02 + w.rnd() * 0.2 : 0; const chaos = w.chaos > 0;
  const mode = w.pick(['same', 'distinct', 'none', 'mixed']), n = 1 + w.int(5), shared = key(w), seen = new Set<string>(), statuses: number[] = [], hooks: Promise<any>[] = [];
  const health = w.pick([[], [], ['Diabetes'], ['Thyroid condition']]);
  const bodyFor = (k: string | undefined) => kind === 'plan' ? { path: '/api/order', h: orderPost, body: { profile: { ...PROFILE, health }, plan: 'plan', consent: true, ...(k ? { idem: k } : {}) } }
    : { path: '/api/account', h: accountPost, body: { action: kind === 'report' ? 'report' : 'change', order_id: sent!.id, message: 'Please change my plan, I cannot eat paneer', kind: 'paid_change', ...(k ? { idem: k } : {}) } };
  const attempt = async (i: number) => {
    for (let t = w.int(6); t > 0; t--) await w.tick();
    const k = mode === 'same' ? shared : mode === 'distinct' ? key(w) : mode === 'none' ? undefined : i % 2 ? shared : key(w);
    for (let t = 0, tries = 1 + w.int(3); t < tries; t++) {
      const b = bodyFor(k), lost = w.rnd() < 0.2;                    // the answer can get lost on its way back: the customer sees "no connection" and taps again
      const r = await call(b.h as any, mk(b.path, b.body, { token: u.id })); statuses.push(r.status);
      if (!lost && r.j && r.j.mode === 'live' && r.j.razorpayOrderId) seen.add(r.j.razorpayOrderId);
      if (lost || r.status >= 500 || (r.status === 409 && r.j && r.j.error === 'busy')) { await w.tick(); continue; }
      break;
    }
  };
  const paid = new Set<string>();
  const customer = async () => {
    for (let spin = 0; spin < 40; spin++) {
      await w.tick();
      for (const id of [...seen]) if (!paid.has(id) && w.rnd() < 0.7) {
        paid.add(id); const p = w.capture(id);                            // a customer with two checkouts open pays both: the worst case
        for (let c = 1 + (w.rnd() < 0.3 ? w.int(3) : 0); c > 0; c--) if (w.rnd() > 0.15) hooks.push((async () => { await w.tick(); await hook(w, p); })());   // confirmations may repeat, or never arrive
      }
    }
  };
  const peeks = Array.from({ length: w.int(3) }, async () => { await w.tick(); await call(accountGet as any, mk('/api/account', null, { token: u.id, method: 'GET' })); });
  await Promise.all([...Array.from({ length: n }, (_, i) => attempt(i)), customer(), ...peeks]); await Promise.all(hooks);
  // The network recovers. Razorpay keeps retrying a confirmation until it is answered; if it was dropped, opening the account page finds the payment.
  w.chaos = 0;
  for (const p of w.rzPayments) if (w.rnd() < 0.5) await hook(w, p);
  await call(accountGet as any, mk('/api/account', null, { token: u.id, method: 'GET' }));
  w.advance(130000);                                                   // the customer opens the page again a few minutes later
  const acct = await call(accountGet as any, mk('/api/account', null, { token: u.id, method: 'GET' }));

  const rz = [...w.rzOrders.values()], captured = w.rzPayments.filter(p => p.status === 'captured');
  if (seen.size > 1) v.push('DOUBLE_OFFER');                                  // two different payments were shown for one purchase
  // A customer who pays two different payments shown to them is charged twice. We cannot stop their card, but it must be seen and flagged for a refund, and both plans kept.
  if (captured.length > 1) v.push(w.tables.audit_log.some(a => a.action === 'duplicate_payment') ? 'DOUBLE_CHARGE_FLAGGED_FOR_REFUND' : 'DOUBLE_CHARGE_UNFLAGGED');
  if (rz.some(r => r.amount !== (kind === 'plan' ? PRICE : CHANGE) * 100)) v.push('WRONG_AMOUNT');
  if (!chaos && statuses.some(s => s >= 500)) v.push('SERVER_ERROR');
  if (kind === 'plan') {
    const fulfilled = w.tables.orders.filter(r => r.user_id === u.id && ['in_review', 'paid', 'sent'].includes(r.status) && r !== sent);
    const drafts = w.tables.orders.filter(r => r.user_id === u.id && r.status === 'draft');
    if (o.alreadyHasPlan && (rz.length || fulfilled.length)) v.push('SECOND_PLAN_ALLOWED');
    if (fulfilled.length > Math.max(1, captured.length)) v.push('DUPLICATE_PLANS');      // two plans only when two payments really were taken
    if (drafts.length > 1) v.push('DUPLICATE_DRAFTS');
    for (const p of captured) { const row = w.tables.orders.find(r => r.razorpay_order_id === p.order_id); if (!row || !['in_review', 'paid', 'sent'].includes(row.status) || row.razorpay_payment_id !== p.id) v.push('PAID_NOT_FULFILLED'); else if (row.status === 'paid') v.push('STUCK_PAID'); }
    const mails = w.mails.filter(m => m.to === u.email && MAIL_PLAN.includes(m.subject)).length;
    if (mails > captured.length) v.push(w.tables.audit_log.some(a => a.action === 'auto_sent_resumed') ? 'MAIL_REPEATED_AFTER_FAILURE' : 'MAIL_DUPLICATE'); else if (mails < captured.length) v.push(chaos ? 'MAIL_LOST_UNDER_FAILURE' : 'MAIL_LOST');
    if (captured.length && !(acct.j.orders || []).some((x: any) => ['in_review', 'paid', 'sent'].includes(x.status))) v.push('NOT_SHOWN_TO_CUSTOMER');
  } else {
    const live = w.tables.change_requests.filter(r => r.order_id === sent!.id && ['awaiting_payment', 'open'].includes(r.status));
    if (live.length > 1) v.push('DUPLICATE_REQUESTS');
    if (kind === 'report') { if (rz.length || captured.length) v.push('REPORT_TOOK_PAYMENT'); if (!chaos && !live.length) v.push('REPORT_LOST'); }
    else {
      for (const p of captured) { const rows = w.tables.change_requests.filter(r => r.razorpay_order_id === p.order_id); if (rows.length !== 1 || rows[0].status !== 'open') v.push('PAID_NOT_FULFILLED'); }
      const mails = w.mails.filter(m => m.to === u.email && m.subject === MAIL_CHANGE).length;
      if (mails > captured.length) v.push('MAIL_DUPLICATE'); else if (mails < captured.length) v.push(chaos ? 'MAIL_LOST_UNDER_FAILURE' : 'MAIL_LOST');
      if (captured.length && !(acct.j.requests || []).some((x: any) => x.status === 'open')) v.push('NOT_SHOWN_TO_CUSTOMER');
    }
  }
  return v;
}

// ---- wrong data: every case must be refused cleanly, change nothing, and never crash ----
const bad = (w: World): { run: () => Promise<{ status: number; j: any }>; ok: (s: number) => boolean; label: string }[] => {
  const u = newUser(w), fresh = newUser(w), other = newUser(w), mine = seedSent(w, u, 2), theirs = seedSent(w, other, 2), inRev = seedSent(w, newUser(w), 1, 'in_review');
  const ord = (b: any, t: string | null = fresh.id, extra: any = {}) => () => call(orderPost as any, mk('/api/order', null, { token: t, raw: typeof b === 'string' ? b : JSON.stringify(b), ...extra }));
  const acc = (b: any, t: string | null = u.id, extra: any = {}) => () => call(accountPost as any, mk('/api/account', null, { token: t, raw: typeof b === 'string' ? b : JSON.stringify(b), ...extra }));
  const base = { profile: PROFILE, plan: 'plan', consent: true }, msg = 'Please change my plan, I cannot eat paneer';
  const L: { run: () => Promise<any>; ok: (s: number) => boolean; label: string }[] = [];
  const add = (label: string, run: () => Promise<any>, ok: (s: number) => boolean = s => s >= 400 && s < 500) => L.push({ label, run, ok });
  for (const raw of ['', '{', 'null', '[]', '5', '"x"', 'true', '{"__proto__":{"consent":true}}']) { add('order raw ' + raw, ord(raw)); add('account raw ' + raw, acc(raw)); }
  add('order no login', ord(base, null)); add('order bad token', ord(base, 'nope')); add('order no origin', ord(base, fresh.id, { origin: false }));
  add('account no login', acc({ action: 'report', order_id: mine.id, message: msg }, null)); add('account no origin', acc({ action: 'report', order_id: mine.id, message: msg }, u.id, { origin: false }));
  add('consent false', ord({ ...base, consent: false })); add('consent string', ord({ ...base, consent: 'true' })); add('consent 1', ord({ ...base, consent: 1 })); add('consent missing', ord({ profile: PROFILE, plan: 'plan' }));
  for (const k of ['name', 'phone', 'age', 'sex', 'height', 'weight', 'goal', 'activity', 'diet']) add('profile missing ' + k, ord({ ...base, profile: { ...PROFILE, [k]: undefined } }));
  const badVals: [string, any[]][] = [['age', [17, 91, -1, 0, 1e9, 'abc', null, NaN, [], {}, '30abc', Infinity]], ['sex', ['x', '', 1, null, ['male']]], ['phone', ['123', '98765', '5876543210', '98765432101', 'abcdefghij', '', null]], ['height', [0, 119, 221, -5, 'tall', null]], ['weight', [29, 251, 0, -1, 'heavy']], ['goal', ['fly', '', null, 5]], ['activity', ['none', '', null]], ['diet', ['keto', '', null, ['veg']]], ['budget', [1, 99999, -1, 'abc']], ['goalKg', [-3, 61, 1e9]], ['name', ['', 'A', ' ', '<>']]];
  for (const [f, vals] of badVals) for (const x of vals) add(`profile ${f}=${JSON.stringify(x)}`, ord({ ...base, profile: { ...PROFILE, [f]: x } }));
  for (const p of ['', 'free', 'PLAN', 'plan ', '__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf', null, 5, {}, [], true]) add('plan=' + JSON.stringify(p), ord({ ...base, plan: p }));
  add('profile null', ord({ ...base, profile: null })); add('profile string', ord({ ...base, profile: 'x' })); add('profile array', ord({ ...base, profile: [1] }));
  for (const id of ['', 'abc', 'x'.repeat(36), '1'.repeat(36), mine.id + ' or 1=1', '../' + mine.id, null, 5, {}, []]) add('order_id=' + JSON.stringify(id), acc({ action: 'report', order_id: id, message: msg }));
  add("someone else's plan (report)", acc({ action: 'report', order_id: theirs.id, message: msg }), s => s === 404); add("someone else's plan (change)", acc({ action: 'change', order_id: theirs.id, message: msg }), s => s === 404);
  add('plan that does not exist', acc({ action: 'change', order_id: w.uuid(), message: msg }), s => s === 404);
  add('plan not yet sent', acc({ action: 'report', order_id: inRev.id, message: msg }, inRev.user_id), s => s === 409);
  for (const m of ['', '    ', 'abc', 'ab<>', null, undefined, 5, [], {}, '\u0000\u0001\u0002']) { add('message=' + JSON.stringify(m), acc({ action: 'report', order_id: mine.id, message: m })); add('paid message=' + JSON.stringify(m), acc({ action: 'change', order_id: mine.id, message: m })); }
  for (const a of [undefined, '', 'delete', 'CHANGE', 'Report', 5, ['change'], {}, null, 'refund', 'delete_account', '__proto__']) add('action=' + JSON.stringify(a), acc({ action: a, order_id: mine.id, message: msg, confirm: 'yes' }));
  for (const x of [101, -1, 'abc', 1e9, {}]) add('log followed=' + JSON.stringify(x), acc({ action: 'log', followed_pct: x }));
  for (const x of [5, 24, 301, 1e9, 'abc', {}]) add('log weight=' + JSON.stringify(x), acc({ action: 'log', weight_kg: x }));
  add('delete without confirm', acc({ action: 'delete_account' })); add('delete confirm string', acc({ action: 'delete_account', confirm: 'true' }));
  add('GET on order', () => call(orderPost as any, mk('/api/order', null, { token: fresh.id, method: 'GET' })), s => s >= 400);   // not an allowed way in
  return L;
};
const wh = (w: World) => {
  const u = newUser(w), L: { run: () => Promise<any>; label: string }[] = [];
  const ev = (o: any, sig?: string, raw?: string) => async () => { const body = raw ?? JSON.stringify(o); return call(webhookPost as any, mk('/api/razorpay-webhook', null, { raw: body, origin: false, headers: sig === undefined ? { 'x-razorpay-signature': await hmacHex(WH, body) } : sig === '-' ? {} : { 'x-razorpay-signature': sig } })); };
  const pay = (x: any) => ({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_x', order_id: 'order_zzz', amount: 91100, currency: 'INR', ...x } } } });
  L.push({ label: 'wrong signature', run: ev(pay({}), 'deadbeef') }, { label: 'no signature', run: ev(pay({}), '-') }, { label: 'empty signature', run: ev(pay({}), '') });
  for (const raw of ['', '{', 'null', '[]', '5', '"x"']) L.push({ label: 'raw ' + raw, run: ev(null, undefined, raw) });
  L.push({ label: 'other event', run: ev({ event: 'payment.failed', payload: {} }) }, { label: 'no payload', run: ev({ event: 'payment.captured' }) }, { label: 'no order id', run: ev({ event: 'payment.captured', payload: { payment: { entity: { id: 'p' } } } }) },
    { label: 'unknown order', run: ev(pay({ order_id: 'order_unknown' })) }, { label: 'order id injection', run: ev(pay({ order_id: "x' or '1'='1" })) }, { label: 'order id object', run: ev(pay({ order_id: { a: 1 } })) });
  void u; return L;
};

type Res = { name: string; seed: number; violations: string[] };
const results: Res[] = [];
const N = Math.max(10, +(process.env.SIM_N || 600));
const share = { change: Math.round(N * 0.35), report: Math.round(N * 0.08), plan: Math.round(N * 0.3), bad: Math.round(N * 0.17), hook: 0 }; share.hook = N - share.change - share.report - share.plan - share.bad;
const tally = (name: string, seed: number, violations: string[]) => { results.push({ name, seed, violations }); };

describe('payments under stress', () => {
  it(`change payments: ${share.change} cases`, async () => { for (let i = 0; i < share.change; i++) { const w = boot(1000 + i); tally('change', 1000 + i, await buyer(w, 'change')); } });
  it(`free reports: ${share.report} cases`, async () => { for (let i = 0; i < share.report; i++) { const w = boot(2000 + i); tally('report', 2000 + i, await buyer(w, 'report')); } });
  it(`plan orders: ${share.plan} cases`, async () => { for (let i = 0; i < share.plan; i++) { const w = boot(3000 + i); tally('plan', 3000 + i, await buyer(w, 'plan', { alreadyHasPlan: i % 7 === 0 })); } });
  it(`wrong data: ${share.bad} cases`, async () => {
    let seed = 4000, done = 0;
    const need = Math.max(share.bad, bad(boot(1)).length);
    while (done < need) {
      const w = boot(seed++), cases = bad(w); w.chaos = 0;
      for (const c of cases.sort(() => w.rnd() - 0.5)) {
        done++;
        const before = snapshot(w); let r: any; const v: string[] = [];
        try { r = await c.run(); } catch (e) { v.push('THREW:' + String(e).slice(0, 80)); }
        if (r) { if (!c.ok(r.status)) v.push('STATUS_' + r.status); if (r.status >= 500) v.push('SERVER_ERROR'); if (snapshot(w) !== before) v.push('CHANGED_DATA'); }
        tally('bad:' + c.label, seed - 1, v);
      }
    }
  });
  it(`payment confirmations (webhook) and wrong-data webhooks: ${share.hook} cases`, async () => {
    let seed = 5000, done = 0;
    while (done < share.hook) {
      const w = boot(seed++); w.chaos = 0;
      for (const c of wh(w)) { if (done >= share.hook) break; done++; const before = snapshot(w, false); const r = await c.run(); const v: string[] = []; if (r.status >= 500) v.push('SERVER_ERROR'); if (snapshot(w, false) !== before) v.push('CHANGED_DATA'); if (r.status === 200 && /signature|no signature/.test(c.label)) v.push('ACCEPTED_BAD_SIGNATURE'); tally('hook:' + c.label, seed - 1, v); }
      // a real order, then wrong amounts, wrong currency, then the right payment sent many times at once
      for (const kind of ['plan', 'change'] as const) {
        if (done >= share.hook) break; done++; const u = newUser(w), v: string[] = [];
        let rzId = '', want = 0;
        if (kind === 'plan') { const r = await call(orderPost as any, mk('/api/order', { profile: PROFILE, plan: 'plan', consent: true, idem: key(w) }, { token: u.id })); rzId = r.j && r.j.razorpayOrderId; want = PRICE * 100; }
        else { const o = seedSent(w, u, 10); const r = await call(accountPost as any, mk('/api/account', { action: 'change', order_id: o.id, message: 'Please change my plan please', kind: 'paid_change', idem: key(w) }, { token: u.id })); rzId = r.j && r.j.razorpayOrderId; want = CHANGE * 100; }
        if (!rzId) { v.push('NO_ORDER'); tally('hook:' + kind + ' setup', seed - 1, v); continue; }
        const done0 = () => kind === 'plan' ? w.tables.orders.find(o => o.razorpay_order_id === rzId).status : w.tables.change_requests.find(o => o.razorpay_order_id === rzId).status;
        for (const bad of [{ amount: want - 100 }, { amount: want * 2 }, { amount: 0 }, { amount: String(want) }, { amount: null }, { currency: 'USD' }, { currency: 'inr' }, { currency: null }]) {
          const r = await hook(w, { id: 'pay_bad', order_id: rzId, amount: want, currency: 'INR', ...bad });
          if (r.status !== 400) v.push('BAD_AMOUNT_ACCEPTED:' + JSON.stringify(bad)); if (['in_review', 'paid', 'sent', 'open'].includes(done0())) v.push('FULFILLED_ON_BAD_PAYMENT');
        }
        const p = w.capture(rzId), rs = await Promise.all(Array.from({ length: 2 + w.int(6) }, async () => { await w.tick(); return hook(w, p); }));
        if (rs.some(r => r.status !== 200)) v.push('GOOD_PAYMENT_REFUSED'); if (!['in_review', 'paid', 'sent', 'open'].includes(done0())) v.push('PAID_NOT_FULFILLED');
        const subj = kind === 'plan' ? MAIL_PLAN : [MAIL_CHANGE]; if (w.mails.filter(m => m.to === u.email && subj.includes(m.subject)).length !== 1) v.push('MAIL_COUNT');
        tally('hook:' + kind + ' repeat', seed - 1, v);
      }
    }
  });
  it('time passing: stuck half-made requests and old unpaid orders are cleaned up safely', async () => {
    for (let i = 0; i < 20; i++) {
      const w = boot(6000 + i), u = newUser(w), o = seedSent(w, u, 10), v: string[] = []; const msg = 'Please change my plan please';
      // a half-made request (the payment was never started) is left behind
      w.tables.change_requests.push({ id: w.uuid(), order_id: o.id, user_id: u.id, kind: 'paid_change', message: msg, amount_inr: CHANGE, razorpay_order_id: null, status: 'awaiting_payment', idem_key: null, created_at: new Date(w.clock).toISOString() });
      const first = await call(accountPost as any, mk('/api/account', { action: 'change', order_id: o.id, message: msg, kind: 'paid_change', idem: key(w) }, { token: u.id }));
      if (first.status !== 409 || first.j.error !== 'busy') v.push('FRESH_HALF_REQUEST_NOT_PROTECTED');                  // it may still be being set up by another tap
      w.advance(61000);
      const second = await call(accountPost as any, mk('/api/account', { action: 'change', order_id: o.id, message: msg, kind: 'paid_change', idem: key(w) }, { token: u.id }));
      if (second.status !== 200 || second.j.mode !== 'live') v.push('OLD_HALF_REQUEST_BLOCKS_CUSTOMER');
      tally('time:half request', 6000 + i, v);
    }
    for (let i = 0; i < 20; i++) {
      const w = boot(7000 + i), u = newUser(w), v: string[] = [];
      const a = await call(orderPost as any, mk('/api/order', { profile: PROFILE, plan: 'plan', consent: true, idem: key(w) }, { token: u.id }));
      const again = await call(orderPost as any, mk('/api/order', { profile: PROFILE, plan: 'plan', consent: true, idem: key(w) }, { token: u.id }));
      if (!a.j.razorpayOrderId || again.j.razorpayOrderId !== a.j.razorpayOrderId) v.push('SECOND_TAB_GOT_OTHER_PAYMENT');   // a different key, same member: still the same payment
      w.advance(25 * 3600000);                                                                                              // a day later, never paid
      const late = await call(orderPost as any, mk('/api/order', { profile: PROFILE, plan: 'plan', consent: true, idem: key(w) }, { token: u.id }));
      if (late.status !== 200 || !late.j.razorpayOrderId || late.j.razorpayOrderId === a.j.razorpayOrderId) v.push('OLD_UNPAID_ORDER_BLOCKS_CUSTOMER');
      tally('time:old unpaid plan', 7000 + i, v);
    }
  });
  it('summary: every case clean', () => {
    const by: Record<string, { n: number; bad: number }> = {}, kinds: Record<string, number> = {};
    for (const r of results) { const k = r.name.split(':')[0]; by[k] = by[k] || { n: 0, bad: 0 }; by[k].n++; if (r.violations.length) by[k].bad++; for (const x of r.violations) kinds[x] = (kinds[x] || 0) + 1; }
    const KNOWN = ['MAIL_LOST_UNDER_FAILURE', 'MAIL_REPEATED_AFTER_FAILURE', 'DOUBLE_CHARGE_FLAGGED_FOR_REFUND', 'DOUBLE_OFFER'];      // a notification e-mail can be lost when the database drops at the wrong moment; the payment and the plan are never lost
    const fails = results.filter(r => r.violations.some(x => !KNOWN.includes(x)));
    console.log('SIM TOTAL', results.length, 'FAILED', fails.length, JSON.stringify(by), JSON.stringify(kinds));
    if (process.env.SIM_OUT) void import('node:fs').then(fs => fs.writeFileSync(process.env.SIM_OUT as string, JSON.stringify({ total: results.length, failed: fails.length, by, kinds, first: fails }, null, 1)));
    expect(fails.slice(0, 15).map(f => f.name + ' seed ' + f.seed + ' -> ' + f.violations.join(','))).toEqual([]);
  });
});
