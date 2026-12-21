// Admin only: the privacy requests people send from the data requests page.
import { json, sameOrigin } from '../_lib/util.js';
import { sb, userFromJwt, audit } from '../_lib/sb.js';
const admin = async (request, env) => { const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, '')); return u && u.role === 'admin' ? u : null; };
export async function onRequestGet({ request, env }) {
  if (!(await admin(request, env))) return json({ error: 'unauthorized' }, 401);
  return json({ items: await sb(env).select('privacy_requests', 'select=id,email,kind,details,status,created_at&order=status.asc,created_at.asc&limit=100') });
}
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  let b; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  if (!/^[0-9a-f-]{36}$/.test(String(b.id || ''))) return json({ error: 'bad_id' }, 400);
  await sb(env).update('privacy_requests', 'id=eq.' + b.id, { status: 'done' });
  await audit(env, u.id, 'privacy_request_done', b.id, {});
  return json({ ok: true });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
