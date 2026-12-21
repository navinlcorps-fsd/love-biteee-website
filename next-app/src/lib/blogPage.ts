// Blog pages are built from the shared template as plain HTML, exactly like the old server did.
import { BLOG_TEMPLATE } from './blogTemplate';
import { esc } from './util';
import type { Env } from './env';

type Vars = { status?: number; TITLE: string; DESC: string; path: string; ROBOTS?: string; cover?: string | null; main: string };

export function blogPage(env: Env, request: Request, vars: Vars): Response {
  let t = BLOG_TEMPLATE;
  const origin = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '');
  const v: Record<string, string> = { ROBOTS: vars.ROBOTS || 'index,follow,max-image-preview:large', OGIMG: '', TITLE: vars.TITLE, DESC: vars.DESC, CANON: origin + vars.path };
  if (vars.cover) v.OGIMG = '<meta property="og:image" content="' + esc(vars.cover) + '">';
  for (const k of ['TITLE', 'DESC', 'CANON', 'ROBOTS']) t = t.split('{{' + k + '}}').join(esc(v[k] || ''));
  t = t.split('{{OGIMG}}').join(v.OGIMG).split('{{MAIN}}').join(vars.main);
  return new Response(t, { status: vars.status || 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } });
}
