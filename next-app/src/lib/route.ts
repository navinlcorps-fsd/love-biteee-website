// Wraps an API handler like the old _middleware did: any crash or 5xx is recorded in the error log and the caller gets a plain JSON 500.
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { getEnv, type Env } from './env';
import { json } from './util';
import { logError } from './errors';

type Handler = (request: Request, env: Env) => Promise<Response> | Response;
const wait = (p: Promise<unknown>) => { try { getCloudflareContext().ctx.waitUntil(p); } catch { /* no request context (tests) */ } };

export const route = (h: Handler) => async (request: Request): Promise<Response> => {
  const env = getEnv(), path = new URL(request.url).pathname;
  try {
    const r = await h(request, env);
    if (r.status >= 500 && r.status !== 503 && path !== '/api/client-error') wait(logError(env, 'api', 'HTTP ' + r.status + ' on ' + request.method + ' ' + path, { url: path }));
    return r;
  } catch (e) {
    wait(logError(env, 'api', e, { url: path }));
    return new Response(JSON.stringify({ error: 'server_error' }), { status: 500, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
};
// Methods a route does not handle answer like the old site did.
export const notAllowed = () => json({ error: 'method_not_allowed' }, 405);
