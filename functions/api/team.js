// Admin only: invite a doctor, dietitian or another admin. Supabase emails them a link where they set their own password.
import { json, sameOrigin, fetchT } from '../_lib/util.js';
import { sb, userFromJwt, audit } from '../_lib/sb.js';

const ROLES = ['doctor', 'dietitian', 'admin'];
async function admin(request, env) {
  const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, ''));
  return u && u.role === 'admin' ? u : null;
}
const authAdmin = (env, path, method, body) => fetchT(env.SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/' + path, { method, headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }, 15000);

export async function onRequestGet({ request, env }) {
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  const db = sb(env);
  const rows = await db.select('profiles', 'select=id,role');
  const r = await authAdmin(env, 'admin/users?per_page=200', 'GET');
  const users = r.ok ? ((await r.json()).users || []) : [];
  const by = Object.fromEntries(users.map(x => [x.id, x]));
  return json({ team: rows.map(p => ({ id: p.id, role: p.role, email: by[p.id] ? by[p.id].email : '', joined: by[p.id] ? !!by[p.id].last_sign_in_at : false })) });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  let b; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const email = String(b.email || '').trim().toLowerCase(), role = String(b.role || '');
  if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email)) return json({ error: 'bad_email' }, 400);
  if (!ROLES.includes(role)) return json({ error: 'bad_role' }, 400);
  const site = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '');
  const r = await authAdmin(env, 'invite?redirect_to=' + encodeURIComponent(site + '/account.html'), 'POST', { email });
  let id, existing = false;
  if (r.ok) { id = (await r.json()).id; }
  else {
    // Already has an account: find it and just give it the role.
    const list = await authAdmin(env, 'admin/users?per_page=200', 'GET');
    const found = list.ok ? ((await list.json()).users || []).find(x => (x.email || '').toLowerCase() === email) : null;
    if (!found) return json({ error: 'invite_failed' }, 502);
    id = found.id; existing = true;
  }
  await sb(env).upsert('profiles', { id, role });
  await audit(env, u.id, 'team_invite', id, { role, existing });
  return json({ ok: true, existing });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
