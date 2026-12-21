'use client';
// Holds the signed-in staff member and the review queue for every /review screen. The layout stays mounted, so Back, Forward
// and reload work on real addresses. Doctor and admin accounts must also pass the two-step (authenticator) check.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { CLIENT_VERSION } from '@/lib/clientVersion';
import type { Queue } from './types';

export type State =
  | { s: 'boot' }
  | { s: 'out'; notice?: string }
  | { s: 'mfa' }
  | { s: 'denied' }
  | { s: 'error' }
  | { s: 'ready'; q: Queue; email: string };
type Ctx = { state: State; reload: () => Promise<void>; signedIn: () => Promise<void>; signOut: () => void };
const C = createContext<Ctx | null>(null);
export const useStaff = () => { const c = useContext(C); if (!c) throw new Error('useStaff outside StaffProvider'); return c; };

let authP: Promise<void> | null = null;
function loadAuth(): Promise<void> {
  if (window.LBAuth) return Promise.resolve();
  if (!authP) authP = new Promise(res => { const s = document.createElement('script'); s.src = '/lb-auth.js?v=' + CLIENT_VERSION; s.onload = () => res(); s.onerror = () => res(); document.body.appendChild(s); });
  return authP;
}
async function fetchQueue(): Promise<State> {
  if (!window.LBAuth.email()) return { s: 'out' };
  const r = await window.LBAuth.api<Queue>('/api/review');
  if (r.status === 401) {
    // Signed in but not allowed in yet: either the second step is still to do, or this is not a staff account.
    const st = await window.LBAuth.api<{ enforced?: boolean; aal2?: boolean }>('/api/staff-status');
    return st.status === 200 && st.j.enforced && !st.j.aal2 ? { s: 'mfa' } : { s: 'denied' };
  }
  if (!r.ok) return { s: 'error' };
  return { s: 'ready', q: r.j, email: window.LBAuth.email() || '' };
}
let bootP: Promise<State> | null = null;
function boot(): Promise<State> {
  if (!bootP) bootP = (async (): Promise<State> => { await loadAuth(); return window.LBAuth ? fetchQueue() : { s: 'error' }; })();
  return bootP;
}

export function StaffProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ s: 'boot' });
  useEffect(() => { let off = false; boot().then(st => { if (!off) setState(st); }); return () => { off = true; }; }, []);
  const reload = useCallback(async () => { const st = await fetchQueue(); setState(p => st.s === 'error' && p.s === 'ready' ? p : st); }, []);
  const signOut = useCallback(() => { window.LBAuth.signOut(); setState({ s: 'out' }); }, []);
  return <C.Provider value={{ state, reload, signedIn: reload, signOut }}>{children}</C.Provider>;
}
