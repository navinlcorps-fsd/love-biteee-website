import { page, published, fmt, renderBody } from '../_lib/blog.js';
import { esc } from '../_lib/util.js';
export async function onRequestGet({ request, env, params }) {
  const slug = String(params.slug || '').toLowerCase();
  const [p] = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? await published(env, 'slug=eq.' + slug + '&select=slug,title,excerpt,body,cover_url,published_at&limit=1') : [];
  if (!p) return page(env, request, { status: 404, TITLE: 'Article not found', DESC: 'This article does not exist.', ROBOTS: 'noindex', path: '/blog/' + slug, main: '<section class="ph"><div class="wrap"><h1>Article not found</h1></div></section><article class="wrap legal" style="padding:28px 0 56px"><p><a href="/blog">Back to the blog</a></p></article>' });
  const cover = p.cover_url ? '<p><img src="' + esc(p.cover_url) + '" alt="" style="max-width:100%;height:auto;border-radius:16px"></p>' : '';
  const main = '<section class="ph"><div class="wrap"><h1>' + esc(p.title) + '</h1><p>' + esc(fmt(p.published_at)) + '</p></div></section><article class="wrap legal" style="padding:28px 0 56px;max-width:760px">' + cover + renderBody(p.body) + '<p><a href="/blog">All articles</a></p></article>';
  return page(env, request, { TITLE: p.title, DESC: p.excerpt || p.title, path: '/blog/' + p.slug, cover: p.cover_url, main });
}
