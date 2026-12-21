'use client';
// Two-step login for doctor and admin accounts: authenticator app, 6-digit code (Supabase Auth MFA, TOTP).
import { useEffect, useState, type FormEvent } from 'react';

type Factor = { id: string; status: string; factor_type?: string };
type Enroll = { id: string; msg?: string; message?: string; totp: { qr_code: string; secret: string } };

async function verify(factorId: string, code: string): Promise<string> {
  const c = await window.LBAuth.gotrue<{ id: string }>('factors/' + factorId + '/challenge', 'POST', {});
  if (!c.ok) return 'Could not start the check. Try again.';
  const v = await window.LBAuth.gotrue<Session>('factors/' + factorId + '/verify', 'POST', { challenge_id: c.j.id, code: code.replace(/\s/g, '') });
  if (!v.ok) return 'That code is not right. Wait for the next code and try again.';
  window.LBAuth.setSession(v.j);
  return '';
}

export function Mfa({ done }: { done: () => void }) {
  const [factor, setFactor] = useState<string>(''), [enroll, setEnroll] = useState<Enroll | null>(null);
  const [code, setCode] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => {
    let off = false;
    (async () => {
      const u = await window.LBAuth.gotrue<{ factors?: Factor[] }>('user', 'GET');
      if (off) return;
      if (!u.ok) { setMsg('Please sign in again.'); setReady(true); return; }
      const all = (u.j && u.j.factors) || [], ok = all.find(f => f.factor_type === 'totp' && f.status === 'verified');
      if (ok) { setFactor(ok.id); setReady(true); return; }
      // First time: clear half-finished set-ups, then make a new one.
      await Promise.all(all.filter(f => f.status !== 'verified').map(f => window.LBAuth.gotrue('factors/' + f.id, 'DELETE')));
      const r = await window.LBAuth.gotrue<Enroll>('factors', 'POST', { factor_type: 'totp', friendly_name: 'Love biteee ' + Date.now().toString(36), issuer: 'Love biteee' });
      if (off) return;
      if (!r.ok) setMsg('Could not start the set-up. ' + ((r.j && (r.j.msg || r.j.message)) || ''));
      else { setEnroll(r.j); setFactor(r.j.id); }
      setReady(true);
    })();
    return () => { off = true; };
  }, []);
  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!/^\s*\d{3}\s?\d{3}\s*$/.test(code)) return setMsg('Enter the 6 digits from your app.');
    setBusy(true); setMsg('Checking…');
    const err = await verify(factor, code);
    setBusy(false);
    if (err) return setMsg(err);
    done();
  }
  const qr = enroll ? (/^data:/.test(enroll.totp.qr_code) ? enroll.totp.qr_code : 'data:image/svg+xml;utf-8,' + encodeURIComponent(enroll.totp.qr_code)) : '';
  return (
    <div className="acard">
      {!ready ? <p role="status">Loading…</p> : null}
      {ready && enroll ? (
        <>
          <h1 className="acct-h1">Set up two-step login</h1>
          <p>Doctor and admin accounts need a second step. Install an authenticator app (Google Authenticator, Microsoft Authenticator or Authy), scan the picture, then type the 6-digit code it shows.</p>
          <img className="qr" src={qr} alt="QR code to scan with your authenticator app" width="200" height="200" />
          <p className="meta">Cannot scan? Type this key into the app: <b>{enroll.totp.secret}</b></p>
        </>
      ) : null}
      {ready && !enroll && factor ? (<><h1 className="acct-h1">Two-step login</h1><p>Open your authenticator app and type the 6-digit code for Love biteee.</p></>) : null}
      {ready && factor ? (
        <form onSubmit={submit} noValidate>
          <label htmlFor="mfa">6-digit code</label>
          <input id="mfa" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={7} autoFocus value={code} onChange={e => setCode(e.target.value)} />
          <p className="err" role="alert">{msg}</p>
          <button className="btn" type="submit" disabled={busy}><span>Confirm</span></button>
        </form>
      ) : <p className="err" role="alert">{msg}</p>}
    </div>
  );
}
