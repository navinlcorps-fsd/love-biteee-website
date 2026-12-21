// Coarse location hint used only to pick a default language. Nothing is stored or logged.
import { json } from '@/lib/util';
import { route } from '@/lib/route';
const get = (request: Request) => {
  const cf = (request as Request & { cf?: { country?: string; regionCode?: string } }).cf || {};
  const r = json({ country: cf.country || '', region: cf.regionCode || '' });
  r.headers.set('cache-control', 'private, no-store');
  return r;
};
export const GET = route(get);
