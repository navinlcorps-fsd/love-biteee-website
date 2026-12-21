import { json, sameOrigin, clientIp, clean, turnstileOk } from '../_lib/util.js';
import { sb, allow } from '../_lib/sb.js';
import { sendMail } from '../_lib/mail.js';
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const ip = clientIp(request);
  if (!(await allow(env, 'priv:' + ip, 3, 3600))) return json({ error: 'slow_down' }, 429);
  let b; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  if (b.website) return json({ ok: true });                       // honeypot field: bots fill it, people do not
  if (!(await turnstileOk(env, b.turnstile, ip))) return json({ error: 'captcha' }, 400);
  const email = clean(b.email, 100).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || b.ok !== true) return json({ error: 'bad_input' }, 400);
  const kind = ['access', 'delete', 'correct'].includes(b.kind) ? b.kind : 'access';
  const db = sb(env); if (!db) return json({ mode: 'offline' });
  await db.insert('privacy_requests', { email, kind, details: clean(b.details, 1000) });
  if (env.DIETITIAN_EMAIL) { try { await sendMail(env, { to: env.DIETITIAN_EMAIL, subject: 'New data request (' + kind + ')', html: `<p>A data request (${kind}) is waiting. Please answer within 30 days.</p><p><a href="${env.SITE_URL || ''}/review.html">Open the review console, Data requests tab</a></p>` }); } catch { /* never block */ } }
  return json({ ok: true });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
