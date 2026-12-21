// Run: start the site locally (npx wrangler dev --port 8861) with next-app/.dev.vars pointing at the TEST Supabase, then: node scripts/e2e-test.mjs
// Full journeys against the TEST Supabase only (refuses to run on any other project). Cleans up everything it makes.
import fs from 'node:fs'; import crypto from 'node:crypto';
const parse = f => Object.fromEntries(fs.readFileSync(f, 'utf8').split(/\r?\n/).map(l => l.match(/^([A-Z_0-9]+)\s*=\s*(.*)$/)).filter(Boolean).map(m => [m[1], m[2].trim().replace(/^(["'])(.*)\1$/, '$2')]));
const T = parse('D:/lovebiteee/.dev.vars.test'), L = parse('D:/lovebiteee/next-app/.dev.vars');
if (!T.SUPABASE_URL.includes('ugtamr') || L.SUPABASE_URL !== T.SUPABASE_URL) { console.log('REFUSING: not the test project'); process.exit(1); }
const U = T.SUPABASE_URL.replace(/\/$/, ''), SK = T.SUPABASE_SERVICE_ROLE_KEY, AK = T.SUPABASE_ANON_KEY, WH = L.RAZORPAY_WEBHOOK_SECRET;
const svc = { apikey: SK, authorization: 'Bearer ' + SK, 'content-type': 'application/json' };
const BASE = 'http://localhost:8861';
const made = { users: [] };
const rows = []; const check = (name, got, want) => rows.push((want.includes(got) ? 'PASS' : 'FAIL') + '  ' + name + '  (got ' + got + ')');
const b32 = s => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '', out = []; for (const c of s.replace(/=+$/, '').toUpperCase()) bits += A.indexOf(c).toString(2).padStart(5, '0'); for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return Buffer.from(out); };
const totp = secret => { const c = Buffer.alloc(8); c.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000))); const h = crypto.createHmac('sha1', b32(secret)).update(c).digest(); const o = h[19] & 15; return String(((h.readUInt32BE(o) & 0x7fffffff) % 1e6)).padStart(6, '0'); };
async function user(role) {
  const email = 'e2e-' + (role || 'cust') + '-' + Date.now() + Math.floor(Math.random() * 999) + '@example.com', pw = 'Test-' + crypto.randomUUID();
  const cu = await (await fetch(U + '/auth/v1/admin/users', { method: 'POST', headers: svc, body: JSON.stringify({ email, password: pw, email_confirm: true }) })).json();
  made.users.push(cu.id);
  if (role) await fetch(U + '/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { ...svc, prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ id: cu.id, role }) });
  const s1 = await (await fetch(U + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: AK, 'content-type': 'application/json' }, body: JSON.stringify({ email, password: pw }) })).json();
  if (!role) return { id: cu.id, token: s1.access_token, email };
  const H = { apikey: AK, authorization: 'Bearer ' + s1.access_token, 'content-type': 'application/json' };
  const f = await (await fetch(U + '/auth/v1/factors', { method: 'POST', headers: H, body: JSON.stringify({ factor_type: 'totp', friendly_name: 't' + Date.now() }) })).json();
  const ch = await (await fetch(U + '/auth/v1/factors/' + f.id + '/challenge', { method: 'POST', headers: H, body: '{}' })).json();
  const v = await (await fetch(U + '/auth/v1/factors/' + f.id + '/verify', { method: 'POST', headers: H, body: JSON.stringify({ challenge_id: ch.id, code: totp(f.totp.secret) }) })).json();
  return { id: cu.id, role, token: v.access_token, email };
}
const call = async (tok, method, path, body) => { const r = await fetch(BASE + path, { method, headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json', origin: BASE }, body: body ? JSON.stringify(body) : undefined }); let j; try { j = await r.json(); } catch { j = {}; } return { status: r.status, body: j }; };
const pay = async (rzOrder, amountPaise, event = 'payment.captured') => { const raw = JSON.stringify({ event, payload: { payment: { entity: { id: 'pay_e2e' + crypto.randomBytes(5).toString('hex'), order_id: rzOrder, amount: amountPaise, currency: 'INR' } } } }); const sig = crypto.createHmac('sha256', WH).update(raw).digest('hex'); const r = await fetch(BASE + '/api/razorpay-webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-razorpay-signature': sig }, body: raw }); return { status: r.status, body: await r.json().catch(() => ({})) }; };
const row = async (table, q) => (await (await fetch(U + '/rest/v1/' + table + '?' + q, { headers: svc })).json());
const profile = (extra = {}) => ({ name: 'Test Person', phone: '+91 98765 43210', age: 30, sex: 'female', height: 160, weight: 62.5, goal: 'loss', activity: 'light', diet: 'veg', budget: 250, region: 'tamil-nadu', allergies: [], health: [], picks: [], ...extra });
const idem = () => crypto.randomUUID();
try {
  // ---- Customer A: healthy profile -> automatic plan
  const A = await user();
  const k1 = idem();
  const o1 = await call(A.token, 'POST', '/api/order', { profile: profile(), plan: 'plan', consent: true, idem: k1 });
  check('A: order created with payment', o1.body.mode + '/' + o1.status, ['live/200']);
  check('A: automatic tier', o1.body.tier, ['auto']);
  const o1b = await call(A.token, 'POST', '/api/order', { profile: profile(), plan: 'plan', consent: true, idem: k1 });
  check('A: same checkout retried -> same payment', String(o1b.body.razorpayOrderId === o1.body.razorpayOrderId), ['true']);
  check('A: no consent refused', (await call(A.token, 'POST', '/api/order', { profile: profile(), plan: 'plan' })).status, [400]);
  const [d1] = await row('orders', 'id=eq.' + o1.body.orderId + '&select=status,customers(phone)');
  check('A: draft before payment', d1.status, ['draft']);
  check('A: +91 phone saved as 10 digits', d1.customers.phone, ['9876543210']);
  check('A: wrong amount refused', (await pay(o1.body.razorpayOrderId, 100)).status, [400]);
  const p1 = await pay(o1.body.razorpayOrderId, o1.body.amount);
  check('A: payment webhook accepted', p1.status + '/' + p1.body.status, ['200/sent']);
  const p1b = await pay(o1.body.razorpayOrderId, o1.body.amount);
  check('A: duplicate webhook harmless', String(p1b.status), ['200']);
  const [s1] = await row('orders', 'id=eq.' + o1.body.orderId + '&select=status,plan_json,sent_at');
  check('A: plan built and sent', s1.status + '/' + !!s1.plan_json + '/' + !!s1.sent_at, ['sent/true/true']);
  const mp = await call(A.token, 'GET', '/api/my-plans');
  check('A: sees own plan', String((mp.body.orders || mp.body.items || mp.body.plans || []).length >= 1 || JSON.stringify(mp.body).includes(o1.body.orderId)), ['true']);
  check('A: second plan refused (one per account)', (await call(A.token, 'POST', '/api/order', { profile: profile(), plan: 'plan', consent: true, idem: idem() })).status, [409]);
  const st = await fetch(BASE + '/api/order-status?id=' + o1.body.orderId); check('A: order-status works', String(st.status), ['200']);

  // ---- Customer B cannot touch A's data
  const B = await user();
  check('B: cannot report on A\'s order', (await call(B.token, 'POST', '/api/account', { action: 'report', order_id: o1.body.orderId, message: 'not mine' })).status, [404]);
  check('B: cannot review A\'s order', (await call(B.token, 'POST', '/api/reviews', { orderId: o1.body.orderId, rating: 5, body: 'trying to post on someone else', name: 'B', consent: true })).status, [403]);
  check('B: my-plans empty', String(!JSON.stringify((await call(B.token, 'GET', '/api/my-plans')).body).includes(o1.body.orderId)), ['true']);
  check('B: customer cannot open staff list', (await call(B.token, 'GET', '/api/review')).status, [401, 403]);

  // ---- A after delivery: report, progress, review
  const r1 = await call(A.token, 'POST', '/api/account', { action: 'report', order_id: o1.body.orderId, message: 'I do not eat brinjal, please swap it' });
  check('A: free change request in 7 days', r1.status + '/' + r1.body.free, ['200/true']);
  check('A: second open request refused', (await call(A.token, 'POST', '/api/account', { action: 'report', order_id: o1.body.orderId, message: 'another one' })).status, [409]);
  check('A: progress log saved', (await call(A.token, 'POST', '/api/account', { action: 'log', weight_kg: 62, followed_pct: 80, note: 'ok' })).status, [200]);
  check('A: impossible weight refused', (await call(A.token, 'POST', '/api/account', { action: 'log', weight_kg: 900 })).status, [400]);
  const rv = await call(A.token, 'POST', '/api/reviews', { orderId: o1.body.orderId, rating: 5, body: '<script>alert(1)</script> nice plan really', name: '<b>Asha</b>', city: 'Chennai', consent: true });
  check('A: review posted', rv.status, [200]);
  check('A: review not public before approval', String((await (await fetch(BASE + '/api/reviews')).json()).count), ['0']);

  // ---- Staff
  const [doc, diet, adm] = [await user('doctor'), await user('dietitian'), await user('admin')];
  const lst = await call(adm.token, 'GET', '/api/review'); check('doctor does not see non-medical change (by design)', String(!((await call(doc.token,'GET','/api/review')).body.changes||[]).length), ['true']);
  const chg = (lst.body.changes || []).find(c => c.id === r1.body.id);
  check('admin sees the change request', String(!!chg), ['true']);
  const ca = await call(adm.token, 'POST', '/api/review', { target: 'change', action: 'approve', id: r1.body.id, notes: 'swapped' });
  check('admin completes change request', ca.status, [200]);
  const [crd] = await row('change_requests', 'id=eq.' + r1.body.id + '&select=status'); check('change request done', crd.status, ['done']);
  const pend = await call(adm.token, 'GET', '/api/reviews?pending=1');
  const pid = (pend.body.items || [])[0];
  check('admin sees pending review', String(!!pid), ['true']);
  if (pid) {
    check('admin approves review', (await call(adm.token, 'POST', '/api/reviews', { action: 'moderate', id: pid.id, decision: 'approve' })).status, [200]);
    const pub = await (await fetch(BASE + '/api/reviews')).json();
    check('approved review is public', String(pub.count), ['1']);
    check('review text stored without HTML tags', String(!/<script|<b>/i.test(JSON.stringify(pub.items))), ['true']);
  }

  // ---- Customer C: medical condition -> doctor review
  const C = await user();
  const o3 = await call(C.token, 'POST', '/api/order', { profile: profile({ health: ['Diabetes'] }), plan: 'plan', consent: true, idem: idem() });
  check('C: medical profile goes to review', o3.body.tier, ['review']);
  const p3 = await pay(o3.body.razorpayOrderId, o3.body.amount);
  check('C: paid -> in_review', p3.body.status, ['in_review']);
  check('C: cannot delete account while plan is being prepared', (await call(C.token, 'POST', '/api/account', { action: 'delete_account', confirm: true })).status, [409]);
  check('dietitian cannot approve medical', (await call(diet.token, 'POST', '/api/review', { action: 'approve', id: o3.body.orderId })).status, [403]);
  check('admin cannot approve medical', (await call(adm.token, 'POST', '/api/review', { action: 'approve', id: o3.body.orderId })).status, [403]);
  check('doctor approves', (await call(doc.token, 'POST', '/api/review', { action: 'approve', id: o3.body.orderId, notes: 'fine' })).status, [200]);
  const [s3] = await row('orders', 'id=eq.' + o3.body.orderId + '&select=status'); check('C: plan sent after doctor', s3.status, ['sent']);

  // ---- Customer D: paid change (99) after the free window path
  const pc = await call(A.token, 'POST', '/api/account', { action: 'change', order_id: o1.body.orderId, message: 'Make it non-veg please', kind: 'paid_change' });
  check('A: paid change opens a 99 payment', pc.body.mode + '/' + pc.body.amount, ['live/9900']);
  const again = await call(A.token, 'POST', '/api/account', { action: 'change', order_id: o1.body.orderId, message: 'Make it non-veg please', kind: 'paid_change' }); check('A: closed the 99 window, tries again', again.status + '/' + (again.body.razorpayOrderId === pc.body.razorpayOrderId), ['200/true']); const pp = await pay(pc.body.razorpayOrderId, 9900);
  check('A: 99 paid -> change open', pp.status + '/' + pp.body.change, ['200/true']);

  // ---- Delete account
  const del = await call(A.token, 'POST', '/api/account', { action: 'delete_account', confirm: true });
  check('A: account deleted', del.status, [200]);
  const [ao] = await row('orders', 'id=eq.' + o1.body.orderId + '&select=profile,plan_json,customers(name,email)');
  check('A: personal data wiped', String(ao.customers.name === 'Deleted user' && !ao.plan_json && JSON.stringify(ao.profile) === '{}'), ['true']);
  check('A: old token no longer works', (await call(A.token, 'GET', '/api/my-plans')).status, [401]);
} catch (e) { rows.push('ERROR ' + e.stack); }
finally {
  // remove everything (test project only)
  for (const t of ['customer_reviews', 'change_requests', 'progress_logs']) await fetch(U + '/rest/v1/' + t + '?id=not.is.null', { method: 'DELETE', headers: svc });
  await fetch(U + '/rest/v1/orders?id=not.is.null', { method: 'DELETE', headers: svc });
  await fetch(U + '/rest/v1/customers?id=not.is.null', { method: 'DELETE', headers: svc });
  await fetch(U + '/rest/v1/audit_log?id=gt.0', { method: 'DELETE', headers: svc });
  await fetch(U + '/rest/v1/rate_limits?key=not.is.null', { method: 'DELETE', headers: svc });
  for (const id of made.users) { await fetch(U + '/rest/v1/profiles?id=eq.' + id, { method: 'DELETE', headers: svc }); await fetch(U + '/auth/v1/admin/users/' + id, { method: 'DELETE', headers: svc }); }
  console.log(rows.join('\n'));
  console.log('\n' + rows.filter(r => r.startsWith('PASS')).length + ' pass, ' + rows.filter(r => !r.startsWith('PASS')).length + ' fail; cleaned up');
}
