'use client';
// Decides what each /review address shows: loading, sign-in, the second step, "not a staff account", an error, or the screen.
import { useState, type FormEvent, type ReactNode } from 'react';
import { useStaff } from './StaffContext';
import { Mfa } from './Mfa';
import { StaffShell } from './StaffShell';

function Box({ children }: { children: ReactNode }) {
  return (
    <div className="authpage" role="main">
      <div className="authbox">
        <a className="brand lbimg" href="/" aria-label="Love biteee home"><img src="/brand/lb-logo-360w.webp" srcSet="/brand/lb-logo-360w.webp 360w, /brand/lb-logo-600w.webp 600w" sizes="200px" alt="Love biteee" width="360" height="88" /></a>
        {children}
      </div>
    </div>
  );
}

function SignIn() {
  const { signedIn } = useStaff();
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function submit(ev: FormEvent) {
    ev.preventDefault(); setMsg(''); setBusy(true);
    const r = await window.LBAuth.signIn(email.trim(), pw);
    setBusy(false);
    if (r.error) return setMsg(r.error);
    await signedIn();
  }
  return (
    <Box>
      <div className="acard">
        <h1 className="acct-h1">Staff sign in</h1>
        <p className="fine acct-hello">For doctors and admins.</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="se">Email</label>
          <input id="se" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} />
          <label htmlFor="sp">Password</label>
          <input id="sp" type="password" autoComplete="current-password" required value={pw} onChange={e => setPw(e.target.value)} />
          <p className="err" role="alert">{msg}</p>
          <button className="btn acct-signin" type="submit" disabled={busy}><span>{busy ? 'Please wait…' : 'Sign in'}</span></button>
        </form>
      </div>
    </Box>
  );
}

export function StaffGate({ children }: { children: ReactNode }) {
  const { state, reload, signOut } = useStaff();
  if (state.s === 'boot') return <Box><div className="skel skel-card" role="status" aria-busy="true" /><p className="fine">Loading…</p></Box>;
  if (state.s === 'out') return <SignIn />;
  if (state.s === 'mfa') return <Box><Mfa done={() => { void reload(); }} /><p><button className="linkbtn" type="button" onClick={signOut}>Sign out</button></p></Box>;
  if (state.s === 'denied') return (
    <Box><div className="acard"><h1 className="acct-h1">Not a staff account</h1><p>This account is not a doctor or admin account. Customers sign in at My account.</p>
      <a className="btn" href="/account"><span>Go to My account</span></a> <button className="linkbtn" type="button" onClick={signOut}>Sign out</button></div></Box>
  );
  if (state.s === 'error') return (
    <Box><div className="acard"><h1 className="acct-h1">Could not load the queue</h1><p>Check your connection and try again.</p>
      <button className="btn" type="button" onClick={() => { void reload(); }}><span>Try again</span></button></div></Box>
  );
  return <StaffShell role={state.q.role} email={state.email}>{children}</StaffShell>;
}
