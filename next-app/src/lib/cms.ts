// Site settings edited in the content editor. Defaults apply if the table is empty or not created yet.
import { sb } from './sb';
import type { Env } from './env';
export type Settings = {
  price: number; change_price: number; delivery_std: string; delivery_review: string;
  banner: { on: boolean; text: string; link: string }; faq_extra: { q: string; a: string }[];
};
export const DEFAULTS: Settings = { price: 911, change_price: 99, delivery_std: '6 to 12 hours', delivery_review: '24 to 48 hours', banner: { on: false, text: '', link: '' }, faq_extra: [] };
export async function getSettings(env: Env): Promise<Settings> {
  const out: Settings = { ...DEFAULTS };
  try {
    const db = sb(env);
    if (db) for (const r of (await db.select('site_settings', 'select=id,value')) || []) if (r.id in DEFAULTS) (out as Record<string, unknown>)[r.id] = r.value;
  } catch { /* table missing: defaults */ }
  return out;
}
export const okPrice = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 100000;
export async function getPrices(env: Env): Promise<{ price: number; change: number }> {
  const s = await getSettings(env);
  return { price: okPrice(s.price) ? s.price : DEFAULTS.price, change: okPrice(s.change_price) ? s.change_price : DEFAULTS.change_price };
}
