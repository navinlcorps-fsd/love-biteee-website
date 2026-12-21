// Public: the settings, text and photo replacements and extra FAQs that the content editor controls.
import { json } from '@/lib/util';
import { sb, type Row } from '@/lib/sb';
import { getSettings, okPrice, DEFAULTS } from '@/lib/cms';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';
async function get(_request: Request, env: Env): Promise<Response> {
  const s = await getSettings(env);
  let items: Row[] = [];
  try { const db = sb(env); if (db) items = (await db.select('site_content', 'select=id,replacement,kind&limit=1000')) || []; } catch { /* not created yet */ }
  const r = json({
    price: okPrice(s.price) ? s.price : DEFAULTS.price, change_price: okPrice(s.change_price) ? s.change_price : DEFAULTS.change_price,
    delivery_std: s.delivery_std, delivery_review: s.delivery_review,
    banner: s.banner && s.banner.on && s.banner.text ? { text: s.banner.text, link: s.banner.link || '' } : null,
    faq_extra: Array.isArray(s.faq_extra) ? s.faq_extra : [],
    items: items.map(i => ({ o: i.id, r: i.replacement, k: i.kind }))
  });
  r.headers.set('cache-control', 'public, max-age=30');
  return r;
}
export const GET = route(get);
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
