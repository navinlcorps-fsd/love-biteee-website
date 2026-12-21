// Serves a device-specific build: /m/* for phones, /t/* for tablets, the normal site for desktop.
// URLs stay the same (internal rewrite). ?device=m|t|d sets a cookie to force one.
const PHONE = /iPhone|iPod|Android.*Mobile|Windows Phone|Mobi/i;
const TABLET = /iPad|Tablet|Silk|Kindle|Android(?!.*Mobile)/i;
import { logError } from './_lib/errors.js';
export async function onRequest({ request, env, next, waitUntil }) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path.startsWith('/api/')) {          // error monitoring for every API route
    try {
      const r = await next();
      if (r.status >= 500 && r.status !== 503 && path !== '/api/client-error') waitUntil(logError(env, 'api', 'HTTP ' + r.status + ' on ' + request.method + ' ' + path, { url: path }));
      return r;
    } catch (e) {
      waitUntil(logError(env, 'api', e, { url: path }));
      return new Response(JSON.stringify({ error: 'server_error' }), { status: 500, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
  }
  if (request.method !== 'GET' || /\.[a-z0-9]+$/i.test(path) || /^\/(m|t)(\/|$)/.test(path)) return next();
  const q = url.searchParams.get('device');
  const cookie = (request.headers.get('cookie') || '').match(/(?:^|;\s*)lb_dev=([mtd])/);
  let dev = q && /^[mtd]$/.test(q) ? q : cookie ? cookie[1] : '';
  if (!dev) {
    const ua = request.headers.get('user-agent') || '';
    dev = request.headers.get('sec-ch-ua-mobile') === '?1' ? 'm' : TABLET.test(ua) ? 't' : PHONE.test(ua) ? 'm' : 'd';
  }
  let res = null;
  if (dev !== 'd') {
    const p = path.replace(/\/+$/, '') || '';
    const r = await env.ASSETS.fetch(new Request(new URL('/' + dev + (p || '/'), url), request));
    if (r.ok) res = new Response(r.body, r);
  }
  if (!res) res = await next();
  res = new Response(res.body, res);
  res.headers.set('vary', 'User-Agent, Sec-CH-UA-Mobile, Cookie');
  res.headers.set('cache-control', 'private, no-cache');
  if (q && /^[mtd]$/.test(q)) res.headers.append('set-cookie', 'lb_dev=' + q + '; Path=/; Max-Age=86400; SameSite=Lax');
  return res;
}
