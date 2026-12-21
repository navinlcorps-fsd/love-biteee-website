// Errors reported by visitors' browsers (window.onerror). Rate limited and truncated; never trusted for anything else.
import { json, sameOrigin, clientIp, clean } from '../_lib/util.js';
import { allow } from '../_lib/sb.js';
import { logError } from '../_lib/errors.js';
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(await allow(env, 'cerr:' + clientIp(request), 10, 600))) return json({ ok: true });
  let b; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const message = clean(b.message, 300); if (!message) return json({ ok: true });
  await logError(env, 'browser', { message, stack: clean(b.stack, 1500) }, { url: clean(b.url, 200), ua: clean(request.headers.get('user-agent'), 180) });
  return json({ ok: true });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
