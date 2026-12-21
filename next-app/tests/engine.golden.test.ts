// Golden test: the TypeScript engine must give exactly the same results as the old browser engine (../public/engine.js).
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { LB } from '../src/engine/engine';
import { FOODS } from '../src/engine/foods';

const require = createRequire(import.meta.url);
const g = globalThis as unknown as { window?: unknown; FOODS?: unknown };
g.window = globalThis; g.FOODS = FOODS;           // the old engine reads window.FOODS
const OLD = require('../../public/engine.js');

const sexes = ['male', 'female'], goals = ['loss', 'maintain', 'gain', 'muscle'], acts = ['sedentary', 'light', 'moderate', 'very'], diets = ['veg', 'nonveg', 'vegan'];
const allergySets: string[][] = [[], ['Milk'], ['Gluten', 'Nuts'], ['Egg', 'Soy'], ['Fish and shellfish', 'Sesame']];
const healthSets: string[][] = [[], ['Diabetes'], ['Thyroid condition', 'PCOS or PCOD'], ['Eating disorder history']];
const budgets = [0, 150, 250, 400];
const profiles = [] as Record<string, unknown>[];
let n = 0;
for (const sex of sexes) for (const goal of goals) for (const diet of diets) for (const activity of acts) {
  n++;
  profiles.push({ age: 18 + (n * 7) % 55, sex, height: 150 + (n * 5) % 40, weight: 45 + (n * 11) % 60, goal, activity, diet, budget: budgets[n % 4], allergies: allergySets[n % 5], health: healthSets[n % 4], picks: n % 3 === 0 ? [1, 3, 20, 32] : [] });
}
profiles.push({ age: 17, sex: 'male', height: 170, weight: 60, goal: 'loss', activity: 'light', diet: 'veg' });
profiles.push({ age: 70, sex: 'female', height: 150, weight: 38, goal: 'loss', activity: 'sedentary', diet: 'veg', budget: 0 });
profiles.push({ age: 30, sex: 'male', height: 160, weight: 120, goal: 'loss', activity: 'sedentary', diet: 'nonveg' });

describe('engine: numbers match the old engine, plans follow the rules', () => {
  it('has the same exported functions', () => { expect(Object.keys(LB).sort()).toEqual(Object.keys(OLD).sort()); });
  it(`has ${profiles.length} profiles to compare`, () => { expect(profiles.length).toBeGreaterThan(90); });
  profiles.forEach((p, i) => {
    it(`profile ${i}: targets, assess, allowed and a 7-day build are identical`, () => {
      const pp = p as never;
      // The old engine's numbers must still match exactly; fibre/goalKg/weeks are intentional additions (Dec 2026).
      const newT = LB.targets(pp) as Record<string, number>;
      const { fibre, goalKg, weeks, ...core } = newT;
      expect(core).toEqual(OLD.targets(p));
      expect(fibre).toBe(Math.round(newT.kcal * 0.02));
      expect(goalKg).toBe(0);
      expect(weeks).toBe(0);
      expect(LB.assess(pp)).toEqual(OLD.assess(p));
      expect(LB.allowed(pp).map(f => f.id)).toEqual(OLD.allowed(p).map((f: { id: number }) => f.id));
      // The 7-day build changed on purpose (Dec 2026: more variety, daily salad, green leafy vegetables), so it is checked by rules instead of matching the old one.
      if (!OLD.assess(p).blocked) {
        const b = LB.build(pp, 7), t = LB.targets(pp), okIds = new Set(LB.allowed(pp).map(f => f.id));
        b.days.forEach(d => {
          const ids = d.meals.flatMap(m => m.items.map(x => x.id));
          ids.forEach(id => expect(okIds.has(id)).toBe(true));                           // diet and allergies respected
          const main = ids.filter(id => id !== 30 && id !== 69); expect(new Set(main).size).toBe(main.length);   // no food twice in one day
          expect(Math.abs(d.totals.kcal - t.kcal) / t.kcal).toBeLessThanOrEqual(0.05);  // within 5% of the calorie target
        });
        expect(new Set(b.days.flatMap(d => d.meals.flatMap(m => m.items.map(x => x.id)))).size).toBeGreaterThanOrEqual(Math.min(okIds.size, 15));
      }
    });
  });
  it('swapItem gives an allowed, different food and keeps the day free of repeats', () => {
    const p = profiles[5] as never; const a = LB.build(p, 1), d = a.days[0], ok = new Set(LB.allowed(p).map(f => f.id));
    for (let k = 0; k < 4; k++) {
      const before = d.meals[1].items[0].id;
      if (LB.swapItem(d, 1, 0, p, 1)) expect(d.meals[1].items[0].id).not.toBe(before);
      const ids = d.meals.flatMap(m => m.items.map(x => x.id)); ids.forEach(id => expect(ok.has(id)).toBe(true));
      const main = ids.filter(id => id !== 30 && id !== 69); expect(new Set(main).size).toBe(main.length);
    }
  });
});
