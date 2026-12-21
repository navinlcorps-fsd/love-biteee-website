// Coarse location hint used only to pick a default language. Nothing is stored or logged.
import { json } from '../_lib/util.js';
export const onRequestGet = ({ request }) => {
  const cf = request.cf || {};
  const r = json({ country: cf.country || '', region: cf.regionCode || '' });
  r.headers.set('cache-control', 'private, no-store');
  return r;
};
