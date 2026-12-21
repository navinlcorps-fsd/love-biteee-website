'use client';
// Decides what each /account address shows: loading, sign-in, set-password, an error, or the screen itself inside the frame.
import type { ReactNode } from 'react';
import { useAccount } from './AccountContext';
import { SignIn, SetPassword } from './AuthScreens';
import { Shell } from './Shell';

export function Gate({ children }: { children: ReactNode }) {
  const { state, reload } = useAccount();
  if (state.s === 'boot') return <div className="authpage" role="status" aria-busy="true"><div className="authbox"><div className="skel skel-card" /><p className="fine">Loading your account…</p></div></div>;
  if (state.s === 'out') return <SignIn notice={state.notice} />;
  if (state.s === 'setpw') return <SetPassword kind={state.kind} email={state.email} />;
  if (state.s === 'error') return (
    <div className="authpage" role="main"><div className="authbox"><div className="acard">
      <h1 className="acct-h1">Could not load your account</h1>
      <p>Check your connection and try again. Your plan is safe.</p>
      <button className="btn" type="button" onClick={() => { void reload(); }}><span>Try again</span></button>
    </div></div></div>
  );
  return <Shell email={state.data.email}>{children}</Shell>;
}
