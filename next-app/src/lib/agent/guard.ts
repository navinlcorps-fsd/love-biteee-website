// Safety checks that run BEFORE a plan made without a human reviewer is sent. If any check fails, the plan goes to the admin queue instead.
// Rules are code, not AI: they hold even if the AI misbehaves.
import { LB } from '../../engine/plans';
import type { Row } from '../sb';

const CLAIMS = /\b(cur(e[sd]?|ing)|treat(s|ment|ing)?|detox|diagnos\w*|heal(s|ing)?|medicine|medication|insulin|dose|supplement|burns? fat|boosts? metabolism|lowers? (blood )?(sugar|pressure))\b/i;
const NUMBERS = /\d/;

export type GuardResult = { ok: boolean; problems: string[] };

export function checkAutoPlan(plan: Row, profile: Row, tips: string[]): GuardResult {
  const problems: string[] = [];
  const days: Row[] = Array.isArray(plan && plan.days) ? plan.days : [];
  if (days.length < 7) problems.push('Plan has fewer than 7 days');
  const allowed = new Set<number>(LB.allowed(profile as never).map((f: { id: number }) => f.id));
  const target = plan && plan.targets && Number(plan.targets.kcal);
  const floor = profile.sex === 'male' ? 1500 : 1200;
  days.forEach((d, di) => {
    const meals: Row[] = Array.isArray(d.meals) ? d.meals : [];
    if (!meals.length) problems.push('Day ' + (di + 1) + ' has no meals');
    let kcal = 0;
    meals.forEach(m => {
      const items: Row[] = Array.isArray(m.items) ? m.items : [];
      if (!items.length) problems.push('Day ' + (di + 1) + ' ' + m.label + ' is empty');
      items.forEach(i => { kcal += Number(i.kcal) || 0; if (!allowed.has(Number(i.id))) problems.push('Day ' + (di + 1) + ': ' + i.name + ' is not allowed for this person'); });
      const name = typeof m.name === 'string' ? m.name : '';
      if (name.length > 80) problems.push('A meal name is too long');
      if (CLAIMS.test(name)) problems.push('A meal name makes a health claim');
      if (NUMBERS.test(name)) problems.push('A meal name contains a number');
    });
    if (kcal < floor) problems.push('Day ' + (di + 1) + ' is below ' + floor + ' kcal');
    if (target && (kcal < target * 0.85 || kcal > target * 1.15)) problems.push('Day ' + (di + 1) + ' is more than 15% away from the target');
  });
  if (tips.length && tips.length !== 3) problems.push('Tips are not exactly 3');
  tips.forEach(t => { if (CLAIMS.test(t)) problems.push('A tip makes a health claim'); if (t.length > 220) problems.push('A tip is too long'); });
  return { ok: problems.length === 0, problems: Array.from(new Set(problems)).slice(0, 12) };
}
