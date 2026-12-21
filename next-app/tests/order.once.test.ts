// Paying twice must not be possible: an unpaid payment already started is reused, not duplicated.
import { describe, it, expect } from 'vitest';
import { reuseDraft, closeStaleDrafts } from '../src/lib/pipeline';
const p = { name: 'T', phone: '9876543210', email: 't@example.com', age: 30, sex: 'female', height: 160, weight: 72, goal: 'loss', activity: 'light', budget: 150, diet: 'veg', region: '', allergies: [], health: [], life: {}, picks: [] } as never;
const mkdb = (rows: Record<string, unknown>[]) => { const log: { q: string; patch: unknown }[] = []; return { log, db: { select: async () => rows, update: async (_t: string, q: string, patch: unknown) => { log.push({ q, patch }); return {}; } } as never }; };
describe('one payment per member', () => {
  it('reuses the open payment and refreshes the saved answers', async () => {
    const { db, log } = mkdb([{ id: 'o1', razorpay_order_id: 'order_X', amount_inr: 911 }]);
    const d = await reuseDraft({} as never, db, p, 'plan', 'u1');
    expect(d && d.razorpay_order_id).toBe('order_X'); expect(log.length).toBe(1);
  });
  it('starts fresh when there is nothing open, or the price changed', async () => {
    expect(await reuseDraft({} as never, mkdb([]).db, p, 'plan', 'u1')).toBeNull();
    expect(await reuseDraft({} as never, mkdb([{ id: 'o1', razorpay_order_id: 'order_X', amount_inr: 500 }]).db, p, 'plan', 'u1')).toBeNull();
  });
  it('closes only unpaid stale drafts', async () => {
    const { db, log } = mkdb([]); await closeStaleDrafts(db, 'u1');
    expect(log.length).toBe(2); log.forEach(l => { expect(l.q).toContain('razorpay_payment_id=is.null'); expect(l.q).toContain('status=eq.draft'); });
  });
});

import { validateProfile } from '../src/lib/pipeline';
describe('phone with country code', () => {
  const base = { name: 'Asha', email: 'a@example.com', age: 30, sex: 'female', height: 160, weight: 60, goal: 'loss', activity: 'light', diet: 'veg' };
  it('+91 prefix is removed, not cut into a wrong number', () => { expect(validateProfile({ ...base, phone: '+91 98765 43210' }).p?.phone).toBe('9876543210'); });
  it('leading 0 is removed', () => { expect(validateProfile({ ...base, phone: '098765 43210' }).p?.phone).toBe('9876543210'); });
});
