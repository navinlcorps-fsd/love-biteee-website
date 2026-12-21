// finalizeOrder: who gets an automatic send, who waits for the doctor, and what happens when a safety check fails.
import { describe, it, expect } from 'vitest';
import { LB } from '../src/engine/engine';
import { finalizeOrder } from '../src/lib/pipeline';

const prof = { age: 32, sex: 'female', height: 160, weight: 68, goal: 'loss', activity: 'light', diet: 'veg', budget: 150, allergies: [] as string[], health: [] as string[], picks: [] as number[], region: '', life: {} };
function run(p: typeof prof, tamper?: (plan: ReturnType<typeof LB.build>) => void) {
  const a = LB.assess(p as never), plan = LB.build(p as never, 7); tamper?.(plan);
  const order = { id: 'o1', status: 'draft', tier: a.tier, reasons: a.reasons, profile: p, plan_json: plan, plan_key: 'plan', user_id: null, customers: { name: 'Test', email: 't@example.com' } };
  const updates: Record<string, unknown>[] = [];
  const db = { select: async () => [order], update: async (_t: string, _q: string, patch: Record<string, unknown>) => { updates.push(patch); return {}; }, insert: async () => ({}), upsert: async () => ({}), remove: async () => null, rpc: async () => null };
  return finalizeOrder({} as never, db as never, 'o1').then(r => ({ r, updates }));
}
describe('finalizeOrder routing', () => {
  it('no flags: released to the customer automatically (email off in the test, so the reply says paid)', async () => { const { r, updates } = await run(prof); expect(r.status).not.toBe('in_review'); expect(updates.some(u => u.status === 'sent')).toBe(true); });
  it('health condition: waits for the doctor', async () => { const { r } = await run({ ...prof, health: ['Thyroid condition'] }); expect(r.status).toBe('in_review'); });
  it('allergy: waits for the doctor', async () => { const { r } = await run({ ...prof, allergies: ['Soy'] }); expect(r.status).toBe('in_review'); });
  it('risk flag (age over 60): waits for the doctor', async () => { const { r } = await run({ ...prof, age: 66 }); expect(r.status).toBe('in_review'); });
  it('automatic plan that fails a safety check is held, not sent', async () => {
    const { r } = await run(prof, plan => { plan.days[2].meals[0].name = 'Sugar-curing breakfast'; });
    expect(r.status).toBe('in_review');
  });
});
