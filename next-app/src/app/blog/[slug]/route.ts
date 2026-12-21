import { blogPage } from '@/lib/blogPage';
import { published, fmt, renderBody } from '@/lib/blog';
import { esc } from '@/lib/util';
import { getEnv } from '@/lib/env';

export async function GET(request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const env = getEnv();
  const slug = String((await ctx.params).slug || '').toLowerCase();
  const [p] = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? await published(env, 'slug=eq.' + slug + '&select=slug,title,excerpt,body,cover_url,published_at&limit=1') : [];
  if (!p) return blogPage(env, request, { status: 404, TITLE: 'Article not found', DESC: 'This article does not exist.', ROBOTS: 'noindex', path: '/blog/' + slug, main: '<section class="ph"><div class="wrap"><h1>Article not found</h1></div></section><article class="wrap legal blogwrap-n"><p><a href="/blog">Back to the blog</a></p></article>' });
  const cover = p.cover_url ? '<p><img src="' + esc(p.cover_url) + '" alt="" class="blogcover"></p>' : '';
  const main = '<section class="ph"><div class="wrap"><h1>' + esc(p.title) + '</h1><p>' + esc(fmt(p.published_at)) + '</p></div></section><article class="wrap legal blogwrap">' + cover + renderBody(p.body) + '<p><a href="/blog">All articles</a></p></article>';
  return blogPage(env, request, { TITLE: p.title, DESC: p.excerpt || p.title, path: '/blog/' + p.slug, cover: p.cover_url, main });
}
