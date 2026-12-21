import type { Day } from '@/engine/engine';

export type Targets = { kcal: number; protein: number; carbs: number; fat: number; maintenance?: number; bmr?: number; bmi?: number; fibre?: number; goalKg?: number; weeks?: number };
export type PlanJson = { days: Day[]; targets: Targets };
export type Order = { id: string; amount_inr?: number; tier: string; status: string; created_at: string; sent_at?: string; free_until: string; plan_json?: PlanJson | null; tips?: string[] | null };
export type Req = { order_id: string; status: string; message: string; created_at: string; kind: string };
export type Log = { day: string; weight_kg: number | null; followed_pct: number | null };
export type Account = { email: string; price?: number; orders: Order[]; requests: Req[]; logs: Log[] };
export type ChangeReply = { mode?: string; keyId?: string; razorpayOrderId?: string; amount?: number; error?: string };

export const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const statusOf = (o: Order) => o.status === 'sent' || o.status === 'approved' ? 'Ready' : o.status === 'failed' ? 'Not approved' : o.tier === 'review' ? 'In review' : 'Preparing';
export const dueText = (o: Order) => o.tier === 'review'
  ? 'A doctor and our team are reviewing your plan. Expected 24 to 48 hours after payment.'
  : 'Our team is reviewing your plan. Expected 6 to 12 hours after payment.';
