// Love biteee engine: calorie maths, safety triage and meal-plan builder.
// All numbers come from code, never from the AI. Food values are indicative (see foods.js).
import { FOODS, type Food } from './foods';

const F: Food[] = FOODS;
export type Profile = {
  age: number; sex: string; height: number; weight: number; goal: string; activity: string; diet: string;
  goalKg?: number; budget?: number; allergies?: string[]; health?: string[]; picks?: number[]; [k: string]: unknown;
};
export type Item = {
  id: number; name: string; role: string; grams: number; fixed: boolean; share: number; w?: number;
  kcal: number; p: number; c: number; f: number; cost: number; pieces?: number; pieceName?: string;
};
export type Meal = { slot: string; label: string; share: number; items: Item[]; name?: string };
export type Totals = { kcal: number; p: number; c: number; f: number; cost: number };
export type Day = { meals: Meal[]; totals: Totals };
type Part = { f: Food; role: string; w?: number; fixed?: number };
type TplMeal = { slot: string; label: string; share: number; parts: Part[] };
type Targets = ReturnType<typeof targets>;

const byId: Record<number, Food> = Object.fromEntries(F.map(f => [f.id, f]));

const ACT: Record<string, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725 };
const BUDGET_W: Record<number, number> = { 150: 3, 250: 1, 400: 0.3, 0: 0 };

const ROLE_IDS: Record<string, number[]> = {
  bmain: [73, 74, 75, 6, 7, 72, 70, 68, 114, 113],
  bprot: [32, 30, 29, 31, 19, 22, 25],
  grain: [3, 4, 5, 7, 8, 9, 10, 11, 71, 111, 112, 113, 115],
  dgrain: [5, 73, 74, 9, 10, 7, 8, 4, 111, 112, 113],
  pplant: [19, 20, 21, 22, 23, 24, 1, 25, 27, 28, 26, 29, 116, 117, 118, 119],
  pnv: [32, 33, 34, 36, 37, 38, 40, 41, 35, 39, 80, 81, 120, 121, 122],
  veg: [78, 79, 55, 56, 57, 58, 59, 60, 61, 62, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97],
  fruit: [14, 15, 16, 17, 66, 67, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110],
  sprot: [22, 1, 45, 30, 69, 31, 29, 32, 117],
  nuts: [42, 43, 44, 45, 46],
};
const TIFFIN = [73, 74, 75, 72];
const MAXG: Record<string, number> = { grain: 320, dgrain: 260, bmain: 260, pplant: 260, pnv: 220, bprot: 220, fruit: 250, sprot: 120, veg: 200 };
const MING: Record<string, number> = { grain: 70, dgrain: 60, bmain: 60, pplant: 50, pnv: 60, bprot: 50, fruit: 80, sprot: 40, veg: 80 };
const PROTEIN_ROLES = ['pplant', 'pnv', 'bprot', 'sprot'];
let capScale = 1;
// Foods used the previous day, so the next day picks something else where it can (set by build()).
let prevDay = new Set<number>();
// ICMR-NIN Dietary Guidelines for Indians (2024): eat raw vegetables or salad daily, and green leafy vegetables often.
const SALAD = [63, 64, 58, 65];          // cucumber, tomato, carrot, onion
const GREEN_LEAFY = [55, 98, 99, 100];   // spinach, amaranth, methi, drumstick leaves

// ---------- numbers ----------
function bmi(w: number, h: number) { return w / Math.pow(h / 100, 2); }
function bmr(sex: string, w: number, h: number, a: number) { return 10 * w + 6.25 * h - 5 * a + (sex === 'male' ? 5 : -161); }

function targets(p: Pick<Profile, 'age' | 'sex' | 'height' | 'weight' | 'goal' | 'activity' | 'goalKg'>) {
  const b = bmr(p.sex, p.weight, p.height, p.age);
  const maintenance = Math.round(b * ACT[p.activity] / 10) * 10;
  const floor = p.sex === 'male' ? 1500 : 1200;
  let kcal: number;
  if (p.goal === 'loss') kcal = Math.max(floor, maintenance - 450, maintenance * 0.75);
  else if (p.goal === 'gain') kcal = maintenance + 300;
  else if (p.goal === 'muscle') kcal = maintenance + 250;
  else kcal = maintenance;
  kcal = Math.round(kcal / 10) * 10;
  const idealW = 22 * Math.pow(p.height / 100, 2);
  const basisW = bmi(p.weight, p.height) > 30 ? idealW : p.weight;
  const perKg = ({ loss: 1.4, maintain: 1.0, gain: 1.2, muscle: 1.6 } as Record<string, number>)[p.goal];
  let protein = Math.min(basisW * perKg, kcal * 0.35 / 4);
  protein = Math.round(protein);
  const fat = Math.round(kcal * 0.25 / 9);
  const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);
  // Dietary fibre target: ICMR-NIN recommends about 40 g per 2,000 kcal.
  const fibre = Math.round(kcal * 0.02);
  // Steady, safe pace only. The daily gap works out to roughly 0.45 kg/week (loss) or 0.27 kg/week
  // (gain); estimate how many weeks to reach the amount the person asked for.
  const dailyGap = Math.abs(maintenance - kcal);
  const kgPerWeek = dailyGap * 7 / 7700;
  const weeks = p.goalKg && kgPerWeek > 0 ? Math.max(1, Math.round(p.goalKg / kgPerWeek)) : 0;
  return { bmr: Math.round(b), maintenance, kcal, protein, fat, carbs, fibre, bmi: bmi(p.weight, p.height), goalKg: p.goalKg || 0, weeks };
}

// ---------- safety triage ----------
function assess(p: Profile) {
  const reasons: string[] = [];
  if (p.age < 18) return { blocked: true, tier: 'blocked', reasons: ['Love biteee plans are for adults (18+).'] };
  if ((p.health || []).includes('Eating disorder history')) return { blocked: true, tier: 'blocked', reasons: ['We do not provide plans for anyone with an eating-disorder history. Please speak to a doctor.'] };
  const t = targets(p);
  if (p.age > 60) reasons.push('Age over 60');
  if (t.bmi < 18.5) reasons.push('BMI below 18.5');
  if (t.bmi > 35) reasons.push('BMI above 35');
  if (p.goal === 'loss' && t.bmi < 22) reasons.push('Weight loss goal at a lower BMI');
  (p.health || []).forEach(h => reasons.push(h));
  (p.allergies || []).forEach(a => reasons.push('Allergy: ' + a));
  return { blocked: false, tier: reasons.length ? 'review' : 'auto', reasons };
}

// ---------- food filters ----------
function allowed(p: Profile): Food[] {
  const al = new Set(p.allergies || []);
  return F.filter(f => {
    if (p.diet === 'veg' && f.type !== 'veg') return false;
    if (p.diet === 'vegan' && !f.vegan) return false;
    if (al.has('Milk') && (f.group === 'Dairy' || f.id === 2)) return false;
    if (al.has('Gluten') && (f.gluten === 'Yes' || f.gluten === 'No*')) return false;
    if (al.has('Nuts') && String(f.nut).startsWith('Yes')) return false;
    if (al.has('Egg') && f.group === 'Eggs') return false;
    if (al.has('Fish and shellfish') && (f.group === 'Fish & seafood' || f.id === 81)) return false;
    if (al.has('Soy') && (f.group === 'Soy products' || f.id === 26)) return false;
    if (al.has('Sesame') && f.id === 49) return false;
    return true;
  });
}

// ---------- plan builder ----------
function poolFor(role: string, ok: Food[], picks: Set<number>, budget: number | undefined): Food[] {
  const ids = new Set(ROLE_IDS[role]);
  let list = ok.filter(f => ids.has(f.id));
  const picked = list.filter(f => picks.has(f.id));
  if (picked.length) list = picked;
  const w = budget === undefined ? 0 : (BUDGET_W[budget] ?? 0);
  const pw = PROTEIN_ROLES.includes(role) && !picked.length ? 0.6 : 0;
  const sc = (f: Food) => f.rs * w - f.p * pw;
  return list.slice().sort((a, b) => (sc(a) - sc(b)) || (ROLE_IDS[role].indexOf(a.id) - ROLE_IDS[role].indexOf(b.id)));
}

function pick(list: Food[], idx: number): Food | null { return list.length ? list[idx % Math.min(list.length, 5)] : null; }
// Rotates through up to 8 options and skips foods already on today's plate, then yesterday's, so the week has more variety.
function pickVaried(list: Food[], idx: number, used: Set<number>): Food | null {
  if (!list.length) return null;
  const n = Math.min(list.length, 8), order = Array.from({ length: n }, (_, k) => list[(idx + k) % n]);
  return order.find(f => !used.has(f.id) && !prevDay.has(f.id)) || order.find(f => !used.has(f.id)) || order[0];
}

function mkItem(food: Food, role: string, grams: number, fixed: boolean): Item {
  return { id: food.id, name: food.name, role, grams, fixed: !!fixed, share: 1 } as Item;   // nutrient fields are filled in by nutr()
}

function dayTemplate(day: number, p: Profile, ok: Food[], picks: Set<number>, budget: number | undefined, tk: number): TplMeal[] {
  const nv = p.diet === 'nonveg';
  const P = (r: string) => poolFor(r, ok, picks, budget);
  const animalDay = (slot: number) => nv && ((day + slot) % 2 === 0);
  const protRole = (slot: number) => animalDay(slot) && P('pnv').length ? 'pnv' : 'pplant';
  const used = new Set<number>();
  const safe = (role: string, i: number) => {
    let f = pickVaried(P(role), i, used);
    if (!f || used.has(f.id)) { const wide = pickVaried(poolFor(role, ok, new Set(), budget), i, used); if (wide && (!f || !used.has(wide.id))) f = wide; }   // favourites all used today: widen the choice
    if (f && used.has(f.id) && PROTEIN_ROLES.includes(role)) {        // small food list (vegan plus allergies): borrow another protein food not yet used today
      const alt = pickVaried(poolFor(role === 'pnv' ? 'pnv' : 'pplant', ok, new Set(), budget), i, used); if (alt && !used.has(alt.id)) f = alt;
    }
    if (f) used.add(f.id); return f;
  };
  const meals: TplMeal[] = [];

  // Breakfast
  const bm = safe('bmain', day);
  const b: Part[] = [];
  if (bm) b.push({ f: bm, role: 'bmain', w: 0.5 });
  if (bm && TIFFIN.includes(bm.id) && byId[76] && ok.includes(byId[76])) b.push({ f: byId[76], role: 'veg', fixed: 100 });
  const bp = safe('bprot', day + 1);
  if (bp && !(bm && bp.id === bm.id)) b.push({ f: bp, role: 'bprot', w: 0.3 });
  const bf = safe('fruit', day);
  if (bf) b.push({ f: bf, role: 'fruit', w: 0.2 });
  meals.push({ slot: 'breakfast', label: 'Breakfast', share: 0.25, parts: b });

  // Lunch
  const lg = safe('grain', day);
  const lpR = protRole(0);
  const lp = safe(lpR, day + 2);
  const greens = GREEN_LEAFY.map(id => byId[id]).filter(f => f && ok.includes(f) && !used.has(f.id));
  const green = greens.length ? greens[Math.floor(day / 2) % greens.length] : null;
  const lv = day % 2 === 0 && green ? (used.add(green.id), green) : safe('veg', day + 1);
  const salads = SALAD.map(id => byId[id]).filter(f => f && ok.includes(f));
  const salad = salads.map((_, k) => salads[(day + k) % salads.length]).find(f => !used.has(f.id));
  if (salad) used.add(salad.id);
  const l: Part[] = [];
  if (lg) l.push({ f: lg, role: 'grain', w: 0.45 });
  if (lp) l.push({ f: lp, role: lpR, w: 0.55 });
  if (lv) l.push({ f: lv, role: 'veg', fixed: 120 });
  const curd = ok.find(f => f.id === 69);
  if (curd) l.push({ f: curd, role: 'veg', fixed: 150 });
  if (salad) l.push({ f: salad, role: 'veg', fixed: 75 });
  meals.push({ slot: 'lunch', label: 'Lunch', share: 0.33, parts: l });

  // Snack
  const sf = safe('fruit', day + 2);
  const sp = safe('sprot', day + 3);
  const s: Part[] = [];
  if (sf) s.push({ f: sf, role: 'fruit', w: 0.5 });
  if (sp && !(sf && sp.id === sf.id)) s.push({ f: sp, role: 'sprot', w: 0.5 });
  if (tk >= 2300) {
    const nut = pickVaried(poolFor('nuts', ok, picks, budget), day, used);
    if (nut) s.push({ f: nut, role: 'nuts', fixed: 30 });
  }
  meals.push({ slot: 'snack', label: 'Evening snack', share: 0.12 + (tk >= 2300 ? 0.04 : 0), parts: s });

  // Dinner
  const dg = safe('dgrain', day + 1);
  const dpR = protRole(1);
  const dp = safe(dpR, day + 4);
  const dv = safe('veg', day + 3);
  const d: Part[] = [];
  if (dg) d.push({ f: dg, role: 'dgrain', w: 0.45 });
  if (dp) d.push({ f: dp, role: dpR, w: 0.55 });
  if (dv) d.push({ f: dv, role: 'veg', fixed: 120 });
  meals.push({ slot: 'dinner', label: 'Dinner', share: 0.27, parts: d });
  return meals;
}

function round5(g: number) { return Math.max(5, Math.round(g / 5) * 5); }

function applyPiece(it: Item) {
  const f = byId[it.id];
  if (f.piece) {
    const pg = f.pg as number;
    const n = Math.max(1, Math.round(it.grams / pg));
    it.pieces = n; it.pieceName = f.piece; it.grams = n * pg;
  } else { it.grams = round5(it.grams); delete it.pieces; }
}

function nutr(it: Item) {
  const f = byId[it.id], m = it.grams / 100;
  it.kcal = Math.round(f.k * m); it.p = +(f.p * m).toFixed(1); it.c = +(f.c * m).toFixed(1); it.f = +(f.f * m).toFixed(1);
  it.cost = Math.round(f.rs * m * 10) / 10;
}

function maxFor(it: Item) {
  const f = byId[it.id];
  let mx = (MAXG[it.role] || 250) * (['grain', 'dgrain', 'bmain', 'pplant', 'pnv'].includes(it.role) ? capScale : 1);
  if (f.group === 'Nuts & seeds') mx = 35;
  if (f.id === 29) mx = 120;
  if (f.group === 'Eggs') mx = 200;
  return mx;
}

function totals(meals: Meal[]): Totals {
  const t = { kcal: 0, p: 0, c: 0, f: 0, cost: 0 };
  meals.forEach(m => m.items.forEach(i => { t.kcal += i.kcal; t.p += i.p; t.c += i.c; t.f += i.f; t.cost += i.cost; }));
  t.kcal = Math.round(t.kcal); t.p = Math.round(t.p); t.c = Math.round(t.c); t.f = Math.round(t.f); t.cost = Math.round(t.cost);
  return t;
}

function buildDay(day: number, p: Profile, t: Targets, ok: Food[], picks: Set<number>, budget: number | undefined): Day {
  capScale = Math.max(1, t.kcal / 2000);
  const tpl = dayTemplate(day, p, ok, picks, budget, t.kcal);
  const meals: Meal[] = tpl.map(m => {
    const items = m.parts.map(pt => {
      const it = mkItem(pt.f, pt.role, pt.fixed || 100, !!pt.fixed);
      it.w = pt.w || 0;
      return it;
    });
    return { slot: m.slot, label: m.label, share: m.share, items };
  });
  // initial grams from kcal shares
  meals.forEach(m => {
    const fixedK = m.items.filter(i => i.fixed).reduce((s, i) => s + byId[i.id].k * i.grams / 100, 0);
    const budgetK = Math.max(60, t.kcal * m.share - fixedK);
    m.items.forEach(i => {
      if (!i.fixed) i.grams = Math.min(maxFor(i), Math.max(MING[i.role] || 40, budgetK * (i.w as number) / byId[i.id].k * 100));
    });
  });
  const finalize = () => { meals.forEach(m => m.items.forEach(i => { i.grams = Math.min(i.grams, maxFor(i)); applyPiece(i); nutr(i); })); return totals(meals); };
  let tot = finalize();
  for (let pass = 0; pass < 12; pass++) {
    // protein boost
    if (tot.p < t.protein * 0.95) {
      meals.forEach(m => m.items.forEach(i => { if (PROTEIN_ROLES.includes(i.role)) i.grams *= 1.22; }));
      tot = finalize();
    }
    // calorie balance through carbs and fruit
    const scalable = meals.flatMap(m => m.items).filter(i => ['grain', 'dgrain', 'bmain', 'fruit'].includes(i.role));
    const sk = scalable.reduce((s, i) => s + i.kcal, 0);
    const need = t.kcal - (tot.kcal - sk);
    if (sk > 0) {
      const r = Math.min(1.6, Math.max(0.5, need / sk));
      scalable.forEach(i => { i.grams = Math.max(MING[i.role] || 40, i.grams * r); });
      tot = finalize();
    }
    if (Math.abs(tot.kcal - t.kcal) <= t.kcal * 0.04 && tot.p >= t.protein * 0.9) break;
  }
  // final trim so the day always lands close to the calorie target
  for (let k = 0; k < 25 && (tot.kcal > t.kcal * 1.05 || tot.kcal < t.kcal * 0.95); k++) {
    const r = Math.min(1.15, Math.max(0.88, t.kcal / tot.kcal));
    meals.forEach(m => m.items.forEach(i => { if (!i.fixed) i.grams = Math.max(25, i.grams * r); }));
    const before = tot.kcal; tot = finalize();
    if (tot.kcal === before) break;
  }
  return { meals, totals: tot };
}

function build(p: Profile, days: number) {
  const t = targets(p);
  const ok = allowed(p);
  const picks = new Set<number>(p.picks || []);
  let budget = p.budget ?? 0;
  const out: Day[] = [];
  prevDay = new Set();
  for (let d = 0; d < days; d++) {
    let day = buildDay(d, p, t, ok, picks, budget);
    if (budget && day.totals.cost > budget) {
      // retry with the cheapest options
      const cheap = buildDay(d, p, t, ok, new Set(), 150);
      if (cheap.totals.cost < day.totals.cost) day = cheap;
    }
    day.meals.forEach(m => { m.name = autoName(m); });
    prevDay = new Set(day.meals.flatMap(m => m.items.map(i => i.id)));
    out.push(day);
  }
  return { targets: t, days: out, budget };
}

function short(n: string) { return n.replace(/ \(.*\)/, '').replace(/,.*$/, '').replace('Curd / plain yogurt', 'Curd').replace('Kidney beans', 'Rajma'); }
function autoName(m: Meal) {
  const names = m.items.map(i => short(i.name));
  if (names.length <= 1) return names[0] || m.label;
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

// swap one item for another of the same role, keeping its calories close
function swapItem(day: Day, mi: number, ii: number, p: Profile, direction?: number) {
  const it = day.meals[mi].items[ii];
  const ok = allowed(p);
  const same = ROLE_IDS[it.role] || [];
  const used = new Set(day.meals.flatMap(m => m.items.map(i => i.id)));
  const cands = ok.filter(f => same.includes(f.id) && (f.id === it.id || !used.has(f.id)));
  if (cands.length < 2) return false;
  const cur = cands.findIndex(f => f.id === it.id);
  const next = cands[(cur + (direction || 1) + cands.length) % cands.length];
  const kc = it.kcal;
  it.id = next.id; it.name = next.name;
  it.grams = Math.min(maxFor(it), Math.max(MING[it.role] || 30, kc / next.k * 100));
  applyPiece(it); nutr(it);
  day.meals[mi].name = autoName(day.meals[mi]);
  day.totals = totals(day.meals);
  return true;
}

export const LB = { short, targets, assess, allowed, build, swapItem, byId, ROLE_IDS, bmi };
