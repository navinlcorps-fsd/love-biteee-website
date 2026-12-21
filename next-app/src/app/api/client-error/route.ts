// Errors reported by visitors' browsers (window.onerror). Rate limited and truncated; never trusted for anything else.
import { json, sameOrigin, clientIp, clean } from '@/lib/util';
import { allow, type Row } from '@/lib/sb';
import { logError } from '@/lib/errors';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';
async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(await allow(env, 'cerr:' + clientIp(request), 10, 600))) return json({ ok: true });
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const message = clean(b.message, 300); if (!message) return json({ ok: true });
  await logError(env, 'browser', { message, stack: clean(b.stack, 1500) }, { url: clean(b.url, 200), ua: clean(request.headers.get('user-agent'), 180) });
  return json({ ok: true });
}
export const POST = route(post);
export const GET = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
