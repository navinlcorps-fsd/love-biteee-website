// Runs the plan-writing agent on synthetic profiles and checks every result with the same safety rules used in production.
// Uses the Groq key in ../.dev.vars. Sends only made-up profiles, never customer data. Run: npm run agent:eval
import fs from 'node:fs';
import { LB } from '../src/engine/engine';
import { aiNames } from '../src/lib/ai';
import { checkAutoPlan } from '../src/lib/agent/guard';

const vars = Object.fromEntries(fs.readFileSync('../.dev.vars', 'utf8').split(/\r?\n/).map(l => l.match(/^([A-Z_]+)\s*=\s*(.*)$/)).filter(Boolean).map(m => [m![1], m![2].trim().replace(/^(["'])(.*)\1$/, '$2')]));
const provider = process.argv[2] || 'groq';
const env = { ...vars, AI_PROVIDER: provider, AI_TIMEOUT_MS: '90000', ...(process.argv[3] ? { NVIDIA_MODEL: process.argv[3], GROQ_MODEL: process.argv[3] } : {}) } as never;
const mk = (o: object) => ({ age: 32, sex: 'female', height: 160, weight: 68, goal: 'loss', activity: 'light', diet: 'veg', budget: 150, allergies: [], health: [], picks: [], ...o });
const cases = [mk({}), mk({ sex: 'male', weight: 82, height: 175, goal: 'muscle', diet: 'nonveg', activity: 'moderate' }), mk({ diet: 'vegan' }), mk({ allergies: ['Milk', 'Nuts'] }), mk({ allergies: ['Gluten'], goal: 'maintain' }),
  mk({ goal: 'gain', weight: 52, height: 165 }), mk({ age: 55, goal: 'maintain', diet: 'nonveg' }), mk({ allergies: ['Soy', 'Egg', 'Sesame'], diet: 'veg' })];
const GOAL: Record<string, string> = { loss: 'lose weight gently', maintain: 'eat well and keep weight', gain: 'gain weight healthily', muscle: 'build muscle' };

let pass = 0;
for (let i = 0; i < cases.length; i++) {
  const p = cases[i] as never as Parameters<typeof LB.build>[0] & { goal: string; diet: string };
  if (LB.assess(p).tier === 'review') { console.log(`case ${i + 1}: goes to a doctor, skipped`); continue; }
  const plan = LB.build(p, 7);
  const names = plan.days.map(d => d.meals.map(m => m.items.map(it => LB.short(it.name))));
  const t0 = Date.now(), ai = await aiNames(env, { days: names, goal: GOAL[p.goal], diet: p.diet, lang: 'en' });
  if (!ai) { console.log(`case ${i + 1}: FAIL the agent returned nothing usable`); continue; }
  ai.days.forEach((ds, di) => ds.forEach((n, mi) => { plan.days[di].meals[mi].name = n; }));
  const g = checkAutoPlan(plan, p as never, ai.tips);
  console.log(`case ${i + 1}: ${g.ok ? 'PASS' : 'FAIL ' + g.problems.join('; ')}  (${Date.now() - t0} ms, e.g. "${ai.days[0][0]}")`);
  if (g.ok) pass++;
}
console.log(`${pass} passed`);
process.exit(0);
