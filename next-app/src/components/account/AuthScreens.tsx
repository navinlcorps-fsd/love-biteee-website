'use client';
import { useState, type FormEvent } from 'react';
import { useAccount } from './AccountContext';

function Brand() {
  return (
    <a className="brand lbimg" href="/" aria-label="Love biteee home"><img src="/brand/lb-logo-360w.webp" srcSet="/brand/lb-logo-360w.webp 360w, /brand/lb-logo-600w.webp 600w" sizes="200px" alt="Love biteee. Love &amp; Health in Every Bite." width="360" height="88" /></a>
  );
}

export function SignIn({ notice }: { notice?: string }) {
  const { signedIn } = useAccount();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState(''), [pw, setPw] = useState('');
  const [msg, setMsg] = useState(notice || ''), [busy, setBusy] = useState(false);
  const pick = (m: 'in' | 'up') => { setMode(m); setMsg(''); };
  async function submit(ev: FormEvent) {
    ev.preventDefault(); setMsg('');
    const e = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return setMsg('Enter a valid email.');
    if (pw.length < 8) return setMsg('Password needs at least 8 characters.');
    setBusy(true);
    const r = await (mode === 'in' ? window.LBAuth.signIn(e, pw) : window.LBAuth.signUp(e, pw));
    setBusy(false);
    if (r.error) return setMsg(r.error);
    if (r.confirm) { setMsg('Check your email and tap the link to confirm, then sign in.'); setMode('in'); return; }
    await signedIn();
  }
  function forgot() {
    const e = email.trim();
    if (!e) return setMsg('Enter your email first.');
    window.LBAuth.reset(e);
    setMsg('If that email has an account, a reset link is on its way.');
  }
  return (
    <div className="authpage" role="main">
      <div className="authbox">
        <Brand />
        <div className="acard">
          <h1 className="acct-h1">My account</h1>
          <p className="fine acct-hello">Sign in to see your plan and today’s meals, or to report a problem.</p>
          <div className="atabs" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'on' : ''} onClick={() => pick('in')}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'on' : ''} onClick={() => pick('up')}>Create account</button>
          </div>
          <form onSubmit={submit} noValidate>
            <label htmlFor="ae">Email</label>
            <input id="ae" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} />
            <label htmlFor="ap">Password</label>
            <input id="ap" type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} minLength={8} required value={pw} onChange={e => setPw(e.target.value)} />
            {mode === 'up' && <p className="fine">Use the same email you ordered with, so your plan appears here. At least 8 characters.</p>}
            <p className="err" role="alert">{msg}</p>
            <button className="btn acct-signin" type="submit" disabled={busy}><span>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</span></button>
            <button className="linkbtn" type="button" onClick={forgot}>Forgot password?</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function SetPassword({ kind, email }: { kind: string; email?: string }) {
  const { passwordSet } = useAccount();
  const [a, setA] = useState(''), [b, setB] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function submit(ev: FormEvent) {
    ev.preventDefault(); setMsg('');
    if (a.length < 8) return setMsg('Use at least 8 characters.');
    if (a !== b) return setMsg('The two passwords do not match.');
    setBusy(true);
    const r = await window.LBAuth.setPassword(a);
    if (r.error) { setMsg(r.error); setBusy(false); return; }
    await passwordSet();
  }
  return (
    <div className="authpage" role="main">
      <div className="authbox">
        <Brand />
        <div className="acard">
          <h1 className="acct-h1">{kind === 'invite' ? 'Welcome. Set your password' : 'Set a new password'}</h1>
          <p>{(email ? email + '. ' : '') + 'Choose a password of at least 8 characters.'}</p>
          <form onSubmit={submit} noValidate>
            <label htmlFor="sp1">New password</label>
            <input id="sp1" type="password" autoComplete="new-password" minLength={8} required value={a} onChange={e => setA(e.target.value)} />
            <label htmlFor="sp2">Repeat password</label>
            <input id="sp2" type="password" autoComplete="new-password" minLength={8} required value={b} onChange={e => setB(e.target.value)} />
            <div className="err" role="alert">{msg}</div>
            <button className="btn" type="submit" disabled={busy}><span>{busy ? 'Saving…' : 'Save password'}</span></button>
          </form>
        </div>
      </div>
    </div>
  );
}
