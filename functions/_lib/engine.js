// Server-side access to the exact same engine the browser uses, so numbers never differ.
import './shim.js';
import '../../public/foods.js';
import '../../public/engine.js';
export const LB = globalThis.LB;
export const PLANS = {
  plan: { name: 'Love biteee plan', price: 911, days: 7, review: true },
};
export const CHANGE_PRICE = 99; // every change or new plan after the 7 free days, each time
