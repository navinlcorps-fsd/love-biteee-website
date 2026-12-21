// Tells the dashboard who is signed in and whether they still need to pass two-step login.
import { json } from '../_lib/util.js';
import { userFromJwt } from '../_lib/sb.js';
export async function onRequestGet({ request, env }) {
  const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, ''), { allowAal1: true });
  if (!u) return json({ error: 'not_staff' }, 403);
  return json({ role: u.role, aal2: u.aal === 'aal2', enforced: env.REQUIRE_2FA !== 'off' });
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
