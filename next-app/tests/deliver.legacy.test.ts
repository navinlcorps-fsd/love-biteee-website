// Orders made under the old three-plan version have plan keys the single-plan code does not list. Delivering them must not crash.
import { describe, it, expect } from 'vitest';
import { LB } from '../src/engine/engine';
import { deliver } from '../src/lib/pipeline';

const prof = { age: 32, sex: 'female', height: 160, weight: 68, goal: 'loss', activity: 'light', diet: 'veg', budget: 150, allergies: [] as string[], health: [] as string[], picks: [] as number[], region: '' };
describe('deliver with an old plan key', () => {
  for (const key of ['personal', 'plus', 'plan']) {
    it('plan_key ' + key + ' is delivered and marked sent', async () => {
      const plan = LB.build(prof as never, 7), updates: Record<string, unknown>[] = [];
      const db = { update: async (_t: string, _q: string, patch: Record<string, unknown>) => { updates.push(patch); return {}; } };
      const order = { id: 'abcdef12-0000', plan_key: key, plan_json: plan, tips: [], profile: prof, customers: { name: 'T', email: 't@example.com' } };
      await deliver({} as never, db as never, order as never, true, '');
      expect(updates.some(u => u.status === 'sent')).toBe(true);
    });
  }
});
