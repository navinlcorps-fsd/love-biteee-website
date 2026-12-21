// Minimal Supabase REST client using the service-role key (server only, never sent to the browser).
import { fetchT } from './util';
import type { Env } from './env';

// Rows come back from PostgREST as loosely typed JSON; callers read the fields they selected.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;
export type Db = {
  insert: (table: string, row: Row) => Promise<Row>;
  upsert: (table: string, row: Row) => Promise<Row>;
  select: (table: string, query: string) => Promise<Row[]>;
  update: (table: string, query: string, patch: Row) => Promise<Row | undefined>;
  remove: (table: string, query: string) => Promise<unknown>;
  rpc: (fn: string, args: Row) => Promise<unknown>;
};

export function sb(env: Env): Db | null {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const base = env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1';
  const h = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'content-type': 'application/json' };
  const call = async (path: string, method: string, body?: unknown, prefer?: string) => {
    const r = await fetchT(base + path, { method, headers: { ...h, ...(prefer ? { prefer } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await r.text();
    if (!r.ok) throw new Error('supabase ' + r.status + ' ' + text.slice(0, 200));
    return text ? JSON.parse(text) : null;
  };
  return {
    insert: (table, row) => call('/' + table, 'POST', row, 'return=representation').then(r => r[0]),
    upsert: (table, row) => call('/' + table + '?on_conflict=id', 'POST', row, 'resolution=merge-duplicates,return=representation').then(r => r[0]),
    select: (table, query) => call('/' + table + '?' + query, 'GET'),
    update: (table, query, patch) => call('/' + table + '?' + query, 'PATCH', patch, 'return=representation').then(r => r[0]),
    remove: (table, query) => call('/' + table + '?' + query, 'DELETE', undefined, 'return=minimal'),
    rpc: (fn, args) => call('/rpc/' + fn, 'POST', args),
  };
}

// The sign-in level of a token: "aal2" means the person also entered a two-step code.
const aalOf = (jwt: string): string => {
  try { return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal || 'aal1'; } catch { return 'aal1'; }
};

export type Staff = { id: string; email: string; role: string; aal: string };
// Staff must have passed two-step login (aal2) unless REQUIRE_2FA is set to "off". Pass {allowAal1:true} only to ask
// "who is this and do they still need to set up two-step login?".
export async function userFromJwt(env: Env, jwt: string, opts: { allowAal1?: boolean } = {}): Promise<Staff | null> {
  if (!jwt || !env.SUPABASE_URL) return null;
  const r = await fetchT(env.SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/user', { headers: { apikey: env.SUPABASE_ANON_KEY || '', authorization: 'Bearer ' + jwt } }, 8000);
  if (!r.ok) return null;
  const u = (await r.json()) as { id: string; email: string };
  const db = sb(env); if (!db) return null;
  const p = await db.select('profiles', 'id=eq.' + encodeURIComponent(u.id) + '&select=role');
  if (!p || !p[0]) return null;
  const aal = aalOf(jwt);
  if (env.REQUIRE_2FA !== 'off' && aal !== 'aal2' && !opts.allowAal1) return null;
  return { id: u.id, email: u.email, role: p[0].role, aal };
}
// Returns true when the caller is within the limit. Fails open only if the database is unreachable.
export async function allow(env: Env, key: string, max: number, windowSeconds: number): Promise<boolean> {
  const db = sb(env); if (!db) return true;
  try { return !!(await db.rpc('hit_rate_limit', { p_key: key, p_max: max, p_window_seconds: windowSeconds })); } catch { return true; }
}
export async function audit(env: Env, actor: string | null, action: string, target: string | null, meta?: Row): Promise<void> {
  const db = sb(env); if (!db) return;
  try { await db.insert('audit_log', { actor, action, target, meta: meta || {} }); } catch { /* never block on logging */ }
}

// Any signed-in member (not only reviewers): verifies the token with Supabase Auth.
export async function authUser(env: Env, request: Request): Promise<{ id: string; email: string; confirmed: boolean } | null> {
  const m = /^Bearer (.+)$/.exec(request.headers.get('authorization') || ''); if (!m || !env.SUPABASE_URL) return null;
  try {
    const r = await fetchT(env.SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/user', { headers: { apikey: env.SUPABASE_ANON_KEY || '', authorization: 'Bearer ' + m[1] } }, 8000);
    if (!r.ok) return null; const u = (await r.json()) as { id?: string; email?: string; email_confirmed_at?: string };
    return u && u.id && u.email ? { id: u.id, email: String(u.email).toLowerCase(), confirmed: !!u.email_confirmed_at } : null;
  } catch { return null; }
}

// For code paths where the old site assumed Supabase is configured (an unconfigured server crashed into the 500 handler).
export function sbx(env: Env): Db {
  const db = sb(env); if (!db) throw new Error('Supabase is not configured');
  return db;
}
