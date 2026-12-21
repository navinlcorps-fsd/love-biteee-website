// Admin photo upload for the content editor. Checks the real file type from its first bytes, not the name the browser sends.
import { json, sameOrigin } from '@/lib/util';
import { sb, userFromJwt, audit, allow } from '@/lib/sb';
import { fetchT } from '@/lib/util';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';
const MAX = 2 * 1024 * 1024;
const kind = (b: Uint8Array): [string, string] | null => b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF ? ['image/jpeg', 'jpg']
  : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 ? ['image/png', 'png']
  : b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 ? ['image/webp', 'webp'] : null;
async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, ''));
  if (!u || u.role !== 'admin') return json({ error: 'unauthorized' }, 401);
  if (!env.SUPABASE_URL || !sb(env)) return json({ error: 'not_configured' }, 503);
  if (!(await allow(env, 'up:' + u.id, 30, 3600))) return json({ error: 'slow_down' }, 429);
  const len = Number(request.headers.get('content-length') || 0); if (len > MAX) return json({ error: 'too_big' }, 413);
  const buf = new Uint8Array(await request.arrayBuffer());
  if (!buf.length || buf.length > MAX) return json({ error: buf.length ? 'too_big' : 'empty' }, buf.length ? 413 : 400);
  const k = kind(buf); if (!k) return json({ error: 'bad_type' }, 400);
  const name = Date.now().toString(36) + '-' + crypto.randomUUID().slice(0, 8) + '.' + k[1];
  const base = env.SUPABASE_URL.replace(/\/$/, '');
  const r = await fetchT(base + '/storage/v1/object/site-media/' + name, { method: 'POST', headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY as string, authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'content-type': k[0], 'cache-control': 'max-age=31536000' }, body: buf as unknown as BodyInit }, 20000);
  if (!r.ok) return json({ error: 'upload_failed' }, 502);
  await audit(env, u.email, 'cms_upload', name, { bytes: buf.length });
  return json({ ok: true, url: base + '/storage/v1/object/public/site-media/' + name });
}
export const POST = route(post);
export const GET = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
