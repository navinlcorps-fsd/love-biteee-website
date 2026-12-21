import type { Day, Profile } from '@/engine/engine';

export type Order = { id: string; tier: string; paid_at?: string; created_at: string; plan_json: { days: Day[] }; profile?: Partial<Profile>; customers?: { name?: string } | null; reasons?: string[]; reviewer_notes?: string | null };
export type Change = { id: string; kind?: string; message: string; created_at: string; orders: Order };
export type Queue = { role: string; items: Order[]; changes: Change[] };
export type Role = 'dietitian' | 'doctor' | 'admin';

export const sub = (o: Order) => o.paid_at || o.created_at;
export function dueInfo(o: Order, since: string) {
  const med = o.tier === 'review', hrs = med ? 48 : 12, left = (+new Date(since) + hrs * 3600000 - Date.now()) / 3600000;
  return { late: left < 0, text: left < 0 ? 'Overdue by ' + Math.ceil(-left) + ' h' : Math.ceil(left) + ' h left (target ' + (med ? '24 to 48' : '6 to 12') + ' h)' };
}
export const nameOf = (o: Order) => (o.customers && o.customers.name) || 'Customer';
export const ref = (id: string) => id.slice(0, 8).toUpperCase();
