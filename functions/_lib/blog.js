// Server-rendered blog pages (good for search engines) built from the shared page template.
import { esc } from './util.js';
import { sb } from './sb.js';

// Functions responses do not get the _headers file, so the same policy is set here.
const CSP = "default-src 'self'; script-src 'self' https://checkout.razorpay.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://*.supabase.co https://api.razorpay.com https://lumberjack.razorpay.com https://challenges.cloudflare.com; frame-src https://api.razorpay.com https://checkout.razorpay.com https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const inline = s => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, t, u) => '<a href="' + u + '" rel="noopener nofollow">' + t + '</a>');
// Plain-text writing: blank line = new paragraph, "## " heading, "### " sub-heading, "- " list, ![alt](https://image).
export function renderBody(src) {
  return String(src || '').replace(/\r/g, '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => {
    if (/^## /.test(b)) return '<h2>' + inline(b.slice(3)) + '</h2>';
    if (/^### /.test(b)) return '<h3>' + inline(b.slice(4)) + '</h3>';
    const img = /^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/.exec(b); if (img) return '<p><img src="' + esc(img[2]) + '" alt="' + esc(img[1]) + '" loading="lazy" style="max-width:100%;height:auto;border-radius:14px"></p>';
    const lines = b.split('\n'); if (lines.every(l => /^- /.test(l))) return '<ul>' + lines.map(l => '<li>' + inline(l.slice(2)) + '</li>').join('') + '</ul>';
    return '<p>' + lines.map(inline).join('<br>') + '</p>';
  }).join('\n');
}
export async function page(env, request, vars) {
  const r = await env.ASSETS.fetch(new Request(new URL('/blog-template.html', request.url)));
  let t = await r.text();
  const origin = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '');
  const v = { ROBOTS: 'index,follow,max-image-preview:large', OGIMG: '', ...vars, CANON: origin + vars.path };
  if (vars.cover) v.OGIMG = '<meta property="og:image" content="' + esc(vars.cover) + '">';
  for (const k of ['TITLE', 'DESC', 'CANON', 'ROBOTS']) t = t.split('{{' + k + '}}').join(esc(v[k] || ''));
  t = t.split('{{OGIMG}}').join(v.OGIMG).split('{{MAIN}}').join(vars.main);
  return new Response(t, { status: vars.status || 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60', 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'strict-transport-security': 'max-age=31536000; includeSubDomains' } });
}
export const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
export async function published(env, query) { const db = sb(env); if (!db) return []; try { return (await db.select('blog_posts', 'status=eq.published&' + query)) || []; } catch { return []; } }
