// Admin only: invite a doctor, dietitian or another admin. Supabase emails them a link where they set their own password.
import { json, sameOrigin, fetchT } from '@/lib/util';
import { sb, sbx, userFromJwt, audit, type Row } from '@/lib/sb';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';

const ROLES = ['doctor', 'dietitian', 'admin'];
async function admin(request: Request, env: Env) {
  const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, ''));
  return u && u.role === 'admin' ? u : null;
}
const authAdmin = (env: Env, path: string, method: string, body?: unknown) => fetchT((env.SUPABASE_URL as string).replace(/\/$/, '') + '/auth/v1/' + path, { method, headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY as string, authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }, 15000);

async function get(request: Request, env: Env): Promise<Response> {
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  const db = sbx(env);
  const rows = await db.select('profiles', 'select=id,role');
  const r = await authAdmin(env, 'admin/users?per_page=200', 'GET');
  const users = r.ok ? ((await r.json()).users || []) : [];
  const by = Object.fromEntries(users.map((x: Row) => [x.id, x]));
  return json({ team: rows.map(p => ({ id: p.id, role: p.role, email: by[p.id] ? by[p.id].email : '', joined: by[p.id] ? !!by[p.id].last_sign_in_at : false })) });
}

async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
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
    const found = list.ok ? ((await list.json()).users || []).find((x: Row) => (x.email || '').toLowerCase() === email) : null;
    if (!found) return json({ error: 'invite_failed' }, 502);
    id = found.id; existing = true;
  }
  await sbx(env).upsert('profiles', { id, role });
  await audit(env, u.id, 'team_invite', id, { role, existing });
  return json({ ok: true, existing });
}
export const GET = route(get);
export const POST = route(post);
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
