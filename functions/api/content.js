// Public: the settings, text and photo replacements and extra FAQs that the content editor controls.
import { json } from '../_lib/util.js';
import { sb } from '../_lib/sb.js';
import { getSettings, okPrice, DEFAULTS } from '../_lib/cms.js';
export async function onRequestGet({ env }) {
  const s = await getSettings(env);
  let items = [];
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
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
