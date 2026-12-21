/* eslint-disable @typescript-eslint/no-explicit-any */
// A small, faithful model of the outside world for payment tests: the database (with the same unique-index rules),
// Razorpay, e-mail and the clock. Everything is seeded, so a failing case can be replayed exactly.

export type Rnd = () => number;
export const mulberry32 = (a: number): Rnd => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const splitTop = (s: string): string[] => { const out: string[] = []; let d = 0, cur = ''; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && d === 0) { out.push(cur); cur = ''; } else cur += c; } if (cur) out.push(cur); return out; };
const REL: Record<string, Record<string, [string, string]>> = { change_requests: { orders: ['order_id', 'orders'] }, orders: { customers: ['customer_id', 'customers'] } };

export class World {
  rnd: Rnd; dbi: any; env: any = {};
  clock = Date.UTC(2026, 11, 1, 10, 0, 0);
  migration = true;                          // the change_requests idempotency migration (0009) is applied
  chaos = 0;                                 // chance that a database or Razorpay call fails
  tables: Record<string, any[]> = { customers: [], orders: [], change_requests: [], audit_log: [], site_settings: [] };
  rzOrders = new Map<string, any>(); rzPayments: any[] = []; rzCreated = 0;
  mails: { to: string; subject: string }[] = [];
  users = new Map<string, { id: string; email: string }>();
  seq = 0; errors: string[] = []; logged5xx = 0;
  constructor(public seed: number) { this.rnd = mulberry32(seed); }
  int(n: number) { return Math.floor(this.rnd() * n); }
  pick<T>(a: T[]): T { return a[this.int(a.length)]; }
  async tick() { for (let i = this.int(4); i > 0; i--) await Promise.resolve(); if (this.rnd() < 0.15) await new Promise(r => setImmediate(r)); }
  uuid() { return '00000000-0000-4000-8000-' + (++this.seq).toString(16).padStart(12, '0'); }
  now() { return this.clock; }
  onClock: () => void = () => {};
  advance(ms: number) { this.clock += ms; this.onClock(); }

  // ---- database ----
  private conflict(table: string, row: any, self: any): boolean {
    const keys = (r: any): string[] => {
      const k: string[] = [];
      if (table === 'orders') { if (r.user_id && r.status === 'draft') k.push('draft:' + r.user_id); if (r.idem_key) k.push('idem:' + r.user_id + ':' + r.idem_key); }
      if (table === 'change_requests' && this.migration) { if (r.idem_key) k.push('idem:' + r.user_id + ':' + r.idem_key); if (['awaiting_payment', 'open'].includes(r.status)) k.push('open:' + r.order_id); }
      return k;
    };
    const mine = keys(row); if (!mine.length) return false;
    return this.tables[table].some(o => o !== self && keys(o).some(k => mine.includes(k)));
  }
  private match(row: any, parts: string[]): boolean {
    for (const p of parts) {
      const i = p.indexOf('='); const col = p.slice(0, i), cond = decodeURIComponent(p.slice(i + 1)); const v = row[col];
      if (cond === 'is.null') { if (v != null) return false; }
      else if (cond === 'not.is.null') { if (v == null) return false; }
      else if (cond.startsWith('eq.')) { if (v == null || String(v) !== cond.slice(3)) return false; }
      else if (cond.startsWith('neq.')) { if (v != null && String(v) === cond.slice(4)) return false; }
      else if (cond.startsWith('gte.')) { if (v == null || !(String(v) >= cond.slice(4))) return false; }
      else if (cond.startsWith('lt.')) { if (v == null || !(String(v) < cond.slice(3))) return false; }
      else if (cond.startsWith('in.(')) { if (v == null || !cond.slice(4, -1).split(',').includes(String(v))) return false; }
      else throw new Error('fake db: unsupported filter ' + p);
    }
    return true;
  }
  private project(table: string, row: any, sel: string): any {
    if (!sel || sel === '*') return JSON.parse(JSON.stringify(row));
    const out: any = {};
    for (const it of splitTop(sel)) {
      if (it === '*') { Object.assign(out, JSON.parse(JSON.stringify(row))); continue; }
      const m = /^(\w+)\((.*)\)$/.exec(it);
      if (m) { const rel = REL[table] && REL[table][m[1]]; if (!rel) throw new Error('fake db: no relation ' + m[1]); const t = this.tables[rel[1]].find(x => x.id === row[rel[0]]); out[m[1]] = t ? this.project(rel[1], t, m[2]) : null; }
      else out[it] = row[it] === undefined ? null : JSON.parse(JSON.stringify(row[it]));
    }
    return out;
  }
  private colCheck(table: string, text: string) {
    if (table === 'change_requests' && !this.migration && /(^|[&,(])idem_key\b/.test(text)) throw new Error('supabase 400 {"code":"42703","message":"column change_requests.idem_key does not exist"}');
  }
  private async gate(): Promise<'none' | 'after'> {
    await this.tick(); this.clock += 1; this.onClock();
    if (this.chaos && this.rnd() < this.chaos) { if (this.rnd() < 0.5) throw new Error('supabase network error'); return 'after'; }
    return 'none';
  }
  db() {
    const w = this;
    const rows = (table: string): any[] => { if (!w.tables[table]) w.tables[table] = []; return w.tables[table]; };
    return {
      select: async (table: string, query: string) => {
        w.colCheck(table, query); const g = await w.gate();
        const parts = query.split('&').filter(Boolean); let sel = '*', order = '', limit = 1e9; const f: string[] = [];
        for (const p of parts) { if (p.startsWith('select=')) sel = p.slice(7); else if (p.startsWith('order=')) order = p.slice(6); else if (p.startsWith('limit=')) limit = +p.slice(6); else f.push(p); }
        let out = rows(table).filter(r => w.match(r, f));
        if (order) { const [c, d] = order.split('.'); out = [...out].sort((a, b) => (a[c] < b[c] ? -1 : a[c] > b[c] ? 1 : 0) * (d === 'desc' ? -1 : 1)); }
        const res = out.slice(0, limit).map(r => w.project(table, r, sel));
        if (g === 'after') throw new Error('supabase response lost'); return res;
      },
      insert: async (table: string, row: any) => {
        w.colCheck(table, Object.keys(row).join(',')); const g = await w.gate();
        const r: any = { id: w.uuid(), created_at: new Date(w.clock).toISOString(), ...(table === 'orders' ? { razorpay_order_id: null, razorpay_payment_id: null, idem_key: null, paid_at: null, sent_at: null, tips: null } : {}), ...(table === 'change_requests' ? { idem_key: null, razorpay_order_id: null, status: 'open' } : {}), ...JSON.parse(JSON.stringify(row)) };
        if (w.conflict(table, r, null)) throw new Error('supabase 409 {"code":"23505","message":"duplicate key value violates unique constraint"}');
        rows(table).push(r); if (g === 'after') throw new Error('supabase response lost'); return JSON.parse(JSON.stringify(r));
      },
      upsert: async (table: string, row: any) => { const g = await w.gate(); const r = { id: w.uuid(), ...row }; rows(table).push(r); if (g === 'after') throw new Error('lost'); return r; },
      update: async (table: string, query: string, patch: any) => {
        w.colCheck(table, query + '&' + Object.keys(patch).join(',')); const g = await w.gate();
        const hit = rows(table).filter(r => w.match(r, query.split('&').filter(Boolean)));
        const next = hit.map(r => ({ ...r, ...JSON.parse(JSON.stringify(patch)) }));
        for (let i = 0; i < hit.length; i++) if (w.conflict(table, next[i], hit[i])) throw new Error('supabase 409 {"code":"23505"}');
        hit.forEach((r, i) => Object.assign(r, next[i]));
        if (g === 'after') throw new Error('supabase response lost'); return hit[0] ? JSON.parse(JSON.stringify(hit[0])) : undefined;
      },
      remove: async (table: string, query: string) => {
        const g = await w.gate(); const f = query.split('&').filter(Boolean);
        w.tables[table] = rows(table).filter(r => !w.match(r, f)); if (g === 'after') throw new Error('supabase response lost'); return null;
      },
      rpc: async () => true,
    };
  }

  // ---- Razorpay ----
  async razorpay(url: string, init: any): Promise<Response> {
    await this.tick();
    if (!/^Basic /.test((init && init.headers && init.headers.authorization) || '')) return new Response('{}', { status: 401 });
    let g: 'none' | 'after' = 'none';
    if (this.chaos && this.rnd() < this.chaos) { const x = this.rnd(); if (x < 0.4) throw new TypeError('network down'); if (x < 0.7) return new Response('{"error":"gateway"}', { status: 500 }); g = 'after'; }
    if (url === 'https://api.razorpay.com/v1/orders' && init.method === 'POST') {
      const b = JSON.parse(init.body);
      if (!Number.isInteger(b.amount) || b.amount < 100 || b.currency !== 'INR') return new Response('{"error":"bad amount"}', { status: 400 });
      const o = { id: 'order_' + (++this.rzCreated).toString(36) + 'X' + this.int(1e6), amount: b.amount, currency: b.currency, receipt: b.receipt, notes: b.notes || {}, status: 'created' };
      this.rzOrders.set(o.id, o); if (g === 'after') throw new TypeError('response lost'); return new Response(JSON.stringify(o), { status: 200 });
    }
    const m = /\/v1\/orders\/([^/]+)\/payments$/.exec(url);
    if (m) { if (g === 'after') throw new TypeError('response lost'); return new Response(JSON.stringify({ items: this.rzPayments.filter(p => p.order_id === m[1]) }), { status: 200 }); }
    throw new Error('unexpected fetch ' + url);
  }
  capture(rzOrderId: string): any {
    const o = this.rzOrders.get(rzOrderId); if (!o) return null;
    let p = this.rzPayments.find(x => x.order_id === rzOrderId && x.status === 'captured');
    if (p) return p;                                          // Razorpay lets one order be paid only once
    p = { id: 'pay_' + (++this.seq).toString(36), order_id: rzOrderId, amount: o.amount, currency: o.currency, status: 'captured' };
    this.rzPayments.push(p); return p;
  }
}
