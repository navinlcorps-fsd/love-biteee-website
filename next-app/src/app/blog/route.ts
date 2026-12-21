import { blogPage } from '@/lib/blogPage';
import { published, fmt } from '@/lib/blog';
import { esc } from '@/lib/util';
import { getEnv } from '@/lib/env';

export async function GET(request: Request) {
  const env = getEnv();
  const posts = await published(env, 'select=slug,title,excerpt,cover_url,published_at&order=published_at.desc&limit=60');
  const list = posts.length ? '<div class="blist">' + posts.map(p => '<article class="bcard"><h2><a href="/blog/' + esc(p.slug) + '">' + esc(p.title) + '</a></h2><p class="bmeta">' + esc(fmt(p.published_at)) + '</p><p>' + esc(p.excerpt) + '</p></article>').join('') + '</div>' : '<p>No articles yet. Please check back soon.</p>';
  const main = '<section class="ph"><div class="wrap"><h1>Blog</h1><p>Food, health and everyday eating, written for Indian kitchens.</p></div></section><article class="wrap legal blogwrap">' + list + '</article>';
  return blogPage(env, request, { TITLE: 'Blog', DESC: 'Articles on healthy Indian eating from Love biteee.', path: '/blog', main });
}
