// Admin only: the privacy requests people send from the data requests page.
import { json, sameOrigin } from '@/lib/util';
import { sb, sbx, userFromJwt, audit, type Row } from '@/lib/sb';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';
const admin = async (request: Request, env: Env) => { const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, '')); return u && u.role === 'admin' ? u : null; };
async function get(request: Request, env: Env): Promise<Response> {
  if (!(await admin(request, env))) return json({ error: 'unauthorized' }, 401);
  return json({ items: await sbx(env).select('privacy_requests', 'select=id,email,kind,details,status,created_at&order=status.asc,created_at.asc&limit=100') });
}
async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  if (!/^[0-9a-f-]{36}$/.test(String(b.id || ''))) return json({ error: 'bad_id' }, 400);
  await sbx(env).update('privacy_requests', 'id=eq.' + b.id, { status: 'done' });
  await audit(env, u.id, 'privacy_request_done', b.id, {});
  return json({ ok: true });
}
export const GET = route(get);
export const POST = route(post);
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
