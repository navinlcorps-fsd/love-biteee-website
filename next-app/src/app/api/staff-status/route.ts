// Tells the dashboard who is signed in and whether they still need to pass two-step login.
import { json } from '@/lib/util';
import { userFromJwt } from '@/lib/sb';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';
async function get(request: Request, env: Env): Promise<Response> {
  const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, ''), { allowAal1: true });
  if (!u) return json({ error: 'not_staff' }, 403);
  return json({ role: u.role, aal2: u.aal === 'aal2', enforced: env.REQUIRE_2FA !== 'off' });
}
export const GET = route(get);
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
