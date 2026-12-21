// Safety checks for plans sent without a human reviewer.
import { describe, it, expect } from 'vitest';
import { LB } from '../src/engine/engine';
import { checkAutoPlan } from '../src/lib/agent/guard';
import { buildSystemPrompt } from '../src/lib/agent/skills';

const base = { age: 32, sex: 'female', height: 160, weight: 68, goal: 'loss', activity: 'light', diet: 'veg', budget: 150, allergies: [] as string[], health: [] as string[], picks: [] as number[] } as never;
const tips = ['Drink water through the day.', 'Eat at regular times.', 'Weigh your food for the first week.'];

describe('auto plan guard', () => {
  it('passes a normal plan', () => {
    const plan = LB.build(base, 7); const r = checkAutoPlan(plan, base as never, tips);
    expect(r.problems).toEqual([]); expect(r.ok).toBe(true);
  });
  it('holds a plan with a health claim in a meal name or tip', () => {
    const plan = LB.build(base, 7); plan.days[0].meals[0].name = 'Sugar-curing breakfast';
    expect(checkAutoPlan(plan, base as never, tips).ok).toBe(false);
    expect(checkAutoPlan(LB.build(base, 7), base as never, ['This will cure your thyroid.', 'a', 'b']).ok).toBe(false);
  });
  it('holds a plan that is not 7 days, or whose tips are not 3', () => {
    expect(checkAutoPlan(LB.build(base, 3), base as never, tips).ok).toBe(false);
    expect(checkAutoPlan(LB.build(base, 7), base as never, ['one']).ok).toBe(false);
  });
  it('holds a plan containing a food the person is allergic to', () => {
    const milk = { ...(base as object), allergies: ['Milk'] } as never;
    const plan = LB.build(base, 7);             // built WITHOUT the allergy, so it has dairy
    expect(checkAutoPlan(plan, milk, tips).ok).toBe(false);
    expect(checkAutoPlan(LB.build(milk, 7), milk, tips).ok).toBe(true);
  });
});
describe('who needs a doctor', () => {
  it('any allergy, health condition or risk flag goes to a doctor; otherwise automatic', () => {
    expect(LB.assess(base as never).tier).toBe('auto');
    expect(LB.assess({ ...(base as object), allergies: ['Soy'] } as never).tier).toBe('review');
    expect(LB.assess({ ...(base as object), health: ['Diabetes'] } as never).tier).toBe('review');
    expect(LB.assess({ ...(base as object), age: 65 } as never).tier).toBe('review');
    expect(LB.assess({ ...(base as object), weight: 40 } as never).tier).toBe('review');
  });
});
describe('agent prompt', () => {
  it('contains every skill and the language', () => {
    const p = buildSystemPrompt('Tamil'); for (const k of ['meal names', 'tips', 'safety', 'output', 'Tamil']) expect(p).toContain(k);
  });
});
