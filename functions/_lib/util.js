export const json = (o, s = 200, extra = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });

// Same-site requests only. Browsers send Origin on POST; non-browser callers (webhooks) skip this check and use signatures instead.
export function sameOrigin(request) {
  const o = request.headers.get('origin');
  if (!o) return false;
  try { return new URL(o).host === new URL(request.url).host; } catch { return false; }
}

// Only trust the address Cloudflare itself sets.
export const clientIp = request => request.headers.get('cf-connecting-ip') || 'unknown';

const enc = new TextEncoder();
export async function hmacHex(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// Constant-time comparison so a signature cannot be guessed by timing.
export function safeEqual(a, b) {
  const x = enc.encode(String(a)), y = enc.encode(String(b));
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] || 0) ^ (y[i] || 0);
  return d === 0;
}
export const clean = (s, n = 100) => String(s ?? '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, n);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function fetchT(url, opts = {}, ms = 10000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ctl.signal }); } finally { clearTimeout(t); }
}

// Cloudflare Turnstile. If no secret is set (local dev) the check is skipped.
export async function turnstileOk(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip });
  try { const r = await fetchT('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body }, 8000); return !!(await r.json()).success; } catch { return false; }
}
