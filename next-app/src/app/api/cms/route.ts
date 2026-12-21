// Content editor API. Admin only (and the admin must have passed two-step login).
// GET ?what=settings|content|posts|errors   POST {action: settings_save | content_save | post_save | post_delete}
import { json, sameOrigin, clean } from '@/lib/util';
import { sb, sbx, userFromJwt, audit, type Row } from '@/lib/sb';
import { getSettings, okPrice } from '@/lib/cms';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';

async function admin(request: Request, env: Env) {
  const u = await userFromJwt(env, (request.headers.get('authorization') || '').replace(/^Bearer /i, ''));
  return u && u.role === 'admin' ? u : null;
}
const text = (s: unknown, n: number) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const httpsUrl = (x: unknown) => { const s = String(x || '').trim(); if (!s) return ''; try { const u = new URL(s, 'https://x.invalid'); return u.protocol === 'https:' && u.hostname !== 'x.invalid' ? u.href : ''; } catch { return ''; } };
// Images may only come from our own Supabase storage (uploaded via the editor), so the Content-Security-Policy can forbid other image hosts.
const imgUrl = (x: unknown) => { const u = httpsUrl(x); if (!u) return ''; try { return /(^|\.)supabase\.co$/i.test(new URL(u).hostname) ? u : ''; } catch { return ''; } };
const slugify = (s: unknown) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

async function get(request: Request, env: Env): Promise<Response> {
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  const db = sbx(env), what = new URL(request.url).searchParams.get('what');
  try {
    if (what === 'settings') return json({ settings: await getSettings(env) });
    if (what === 'content') return json({ items: (await db.select('site_content', 'select=id,replacement,kind&order=updated_at.desc&limit=1000')) || [] });
    if (what === 'posts') return json({ items: (await db.select('blog_posts', 'select=id,slug,title,excerpt,body,cover_url,status,published_at,updated_at&order=updated_at.desc&limit=200')) || [] });
    if (what === 'errors') return json({ items: (await db.select('error_log', 'select=id,created_at,source,message,stack,url&order=created_at.desc&limit=100')) || [] });
  } catch (e) { return json({ error: 'not_ready', detail: 'The content tables are not created yet. Run the 0006 SQL in Supabase.' }, 503); }
  return json({ error: 'bad_request' }, 400);
}

async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  const u = await admin(request, env); if (!u) return json({ error: 'unauthorized' }, 401);
  let b: Row; try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const db = sb(env); if (!db) return json({ error: 'not_configured' }, 503);
  try {
    if (b.action === 'settings_save') {
      const out: Row = {};
      const price = Number(b.price), change = Number(b.change_price);
      if (!okPrice(price) || !okPrice(change)) return json({ error: 'bad_price' }, 400);
      out.price = price; out.change_price = change;
      out.delivery_std = text(b.delivery_std, 40) || '6 to 12 hours';
      out.delivery_review = text(b.delivery_review, 40) || '24 to 48 hours';
      const bn = b.banner || {}; const link = bn.link ? httpsUrl(bn.link) || (/^\/[a-z0-9\-_/.#?=]*$/i.test(bn.link) ? bn.link : '') : '';
      out.banner = { on: !!bn.on && !!text(bn.text, 200), text: text(bn.text, 200), link };
      out.faq_extra = (Array.isArray(b.faq_extra) ? b.faq_extra : []).slice(0, 30).map(f => ({ q: text(f && f.q, 200), a: text(f && f.a, 1200) })).filter(f => f.q && f.a);
      for (const k of Object.keys(out)) await db.upsert('site_settings', { id: k, value: out[k], updated_at: new Date().toISOString(), updated_by: u.email });
      await audit(env, u.email, 'cms_settings', null, { price, change_price: change });
      return json({ ok: true });
    }
    if (b.action === 'content_save') {
      const original = text(b.original, 1500), replacement = text(b.replacement, 4000), kind = b.kind === 'image' ? 'image' : 'text';
      if (!original) return json({ error: 'bad_request' }, 400);
      if (kind === 'image' && replacement && !imgUrl(replacement) && !/^media\/[A-Za-z0-9._\-/]+$/.test(replacement)) return json({ error: 'bad_image' }, 400);
      if (!replacement) await db.remove('site_content', 'id=eq.' + encodeURIComponent(original));        // empty = back to the original
      else await db.upsert('site_content', { id: original, replacement: kind === 'image' ? (imgUrl(replacement) || replacement) : replacement, kind, updated_at: new Date().toISOString(), updated_by: u.email });
      await audit(env, u.email, 'cms_content', null, { kind, reset: !replacement });
      return json({ ok: true });
    }
    if (b.action === 'post_save') {
      const title = text(b.title, 140); if (!title) return json({ error: 'title_required' }, 400);
      const slug = slugify(b.slug || title); if (!slug) return json({ error: 'bad_slug' }, 400);
      const row: Row = { slug, title, excerpt: text(b.excerpt, 300), body: String(b.body || '').slice(0, 60000), cover_url: imgUrl(b.cover_url) || null, status: b.status === 'published' ? 'published' : 'draft', updated_at: new Date().toISOString(), author: u.email };
      if (b.id) {
        if (!/^[0-9a-f-]{36}$/.test(String(b.id))) return json({ error: 'bad_id' }, 400);
        const [old] = await db.select('blog_posts', 'id=eq.' + b.id + '&select=published_at');
        (row as Row).published_at = row.status === 'published' ? (old && old.published_at) || new Date().toISOString() : (old ? old.published_at : null);
        const r = await db.update('blog_posts', 'id=eq.' + b.id, row); if (!r) return json({ error: 'not_found' }, 404);
        await audit(env, u.email, 'cms_post_update', b.id, { status: row.status });
        return json({ ok: true, id: b.id, slug });
      }
      (row as Row).published_at = row.status === 'published' ? new Date().toISOString() : null;
      try { const r = await db.insert('blog_posts', row); await audit(env, u.email, 'cms_post_create', r.id, { status: row.status }); return json({ ok: true, id: r.id, slug }); }
      catch (e) { return json({ error: /duplicate|23505/.test(String((e as Error).message)) ? 'slug_taken' : 'failed' }, /duplicate|23505/.test(String((e as Error).message)) ? 409 : 500); }
    }
    if (b.action === 'post_delete') {
      if (!/^[0-9a-f-]{36}$/.test(String(b.id || ''))) return json({ error: 'bad_id' }, 400);
      await db.remove('blog_posts', 'id=eq.' + b.id); await audit(env, u.email, 'cms_post_delete', b.id, {});
      return json({ ok: true });
    }
  } catch (e) {
    if (/relation .* does not exist|42P01|PGRST205|schema cache/.test(String((e as Error).message))) return json({ error: 'not_ready' }, 503);
    throw e;
  }
  return json({ error: 'bad_request' }, 400);
}
export const GET = route(get);
export const POST = route(post);
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
