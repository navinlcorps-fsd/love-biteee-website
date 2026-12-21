// The plan offered, and the engine. Prices here are the built-in defaults; the content editor can change them (see lib/cms.ts).
export { LB } from './engine';
export const PLANS: Record<string, { name: string; price: number; days: number; review: boolean }> = {
  plan: { name: 'Love biteee plan', price: 911, days: 7, review: true },
};
export const CHANGE_PRICE = 99; // every change or new plan after the 7 free days, each time
