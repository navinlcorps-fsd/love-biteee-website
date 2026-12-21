'use client';
// Holds the signed-in member's data for every /account screen. The layout stays mounted while the member moves between
// screens, so the account is loaded once and the Back button, Forward and reload all work on real addresses.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { CLIENT_VERSION } from '@/lib/clientVersion';
import type { Account } from './types';

export type State =
  | { s: 'boot' }
  | { s: 'out'; notice?: string }
  | { s: 'setpw'; kind: string; email?: string }
  | { s: 'error' }
  | { s: 'ready'; data: Account };
type Ctx = { state: State; reload: () => Promise<void>; signedIn: () => Promise<void>; signOut: () => void; passwordSet: () => Promise<void> };
const C = createContext<Ctx | null>(null);
export const useAccount = () => { const c = useContext(C); if (!c) throw new Error('useAccount outside AccountProvider'); return c; };

let authP: Promise<void> | null = null;
function loadAuth(): Promise<void> {
  if (window.LBAuth) return Promise.resolve();
  if (!authP) authP = new Promise(res => { const s = document.createElement('script'); s.src = '/lb-auth.js?v=' + CLIENT_VERSION; s.onload = () => res(); s.onerror = () => res(); document.body.appendChild(s); });
  return authP;
}
async function fetchAccount(): Promise<State> {
  const r = await window.LBAuth.api<Account>('/api/account');
  if (r.status === 401) { window.LBAuth.signOut(); return { s: 'out' }; }
  if (!r.ok) return { s: 'error' };
  return { s: 'ready', data: r.j };
}
// Runs once per page load (also under React's double effect in development): an email link must only be read one time.
let bootP: Promise<State> | null = null;
function boot(): Promise<State> {
  if (!bootP) bootP = (async (): Promise<State> => {
    await loadAuth();
    if (!window.LBAuth) return { s: 'error' };
    const x = await window.LBAuth.fromLink();
    if (x && x.error) return { s: 'out', notice: x.error };
    if (!x) return window.LBAuth.email() ? fetchAccount() : { s: 'out' };
    // A sign-up confirmation link signs the person in. Only invite and password-reset links ask for a password.
    if (x.type !== 'invite' && x.type !== 'recovery') return fetchAccount();
    return { s: 'setpw', kind: x.type, email: x.email };
  })();
  return bootP;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ s: 'boot' });
  useEffect(() => { let off = false; boot().then(st => { if (!off) setState(st); }); return () => { off = true; }; }, []);
  const reload = useCallback(async () => { const st = await fetchAccount(); setState(p => st.s === 'error' && p.s === 'ready' ? p : st); }, []);
  const signOut = useCallback(() => { window.LBAuth.signOut(); setState({ s: 'out' }); }, []);
  const passwordSet = useCallback(async () => {
    // Staff who set their password from an invite go straight to the staff dashboard.
    const rv = await window.LBAuth.api('/api/review');
    if (rv.status === 200) { location.href = '/review'; return; }
    await reload();
  }, [reload]);
  return <C.Provider value={{ state, reload, signedIn: reload, signOut, passwordSet }}>{children}</C.Provider>;
}
