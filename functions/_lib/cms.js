// Site settings edited in the content editor. Defaults apply if the table is empty or not created yet.
import { sb } from './sb.js';
export const DEFAULTS = { price: 911, change_price: 99, delivery_std: '6 to 12 hours', delivery_review: '24 to 48 hours', banner: { on: false, text: '', link: '' }, faq_extra: [] };
export async function getSettings(env) {
  const out = { ...DEFAULTS };
  try { const db = sb(env); if (db) for (const r of (await db.select('site_settings', 'select=id,value')) || []) if (r.id in DEFAULTS) out[r.id] = r.value; } catch { /* table missing: defaults */ }
  return out;
}
const okPrice = n => Number.isInteger(n) && n >= 1 && n <= 100000;
export async function getPrices(env) {
  const s = await getSettings(env);
  return { price: okPrice(s.price) ? s.price : DEFAULTS.price, change: okPrice(s.change_price) ? s.change_price : DEFAULTS.change_price };
}
export { okPrice };
