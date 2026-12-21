'use client';
import { useState } from 'react';
import { useAccount } from './AccountContext';
import { PageHead, useData } from './parts';
import { fmt } from './types';

const STATUS: Record<string, string> = { open: 'with our team', awaiting_payment: 'waiting for payment', done: 'done', rejected: 'could not be done' };

function DeleteBox() {
  const [msg, setMsg] = useState('');
  function del() {
    if (!confirm('Delete your account? Your personal details, health details and plan are removed and cannot be brought back. Payment records stay, without your health details.')) return;
    setMsg('Deleting…');
    window.LBAuth.api<{ error?: string }>('/api/account', { action: 'delete_account', confirm: true }).then(r => {
      if (r.ok) { window.LBAuth.signOut(); location.href = '/'; return; }
      setMsg(r.j && r.j.error === 'in_review' ? 'Your plan is still being prepared. Please wait until it is ready, then delete your account.' : 'Could not delete the account. Please try again or use the data requests page.');
    });
  }
  return (
    <div className="acard">
      <h3>Your data</h3>
      <p className="fine">You can delete your account and the personal and health details we hold. See our privacy policy for what we keep by law.</p>
      <button className="linkbtn" type="button" onClick={del}>Delete my account and data</button>
      <p className="fine" role="status">{msg}</p>
    </div>
  );
}

export function SettingsView() {
  const d = useData(), { signOut } = useAccount();
  return (
    <>
      <PageHead title="My account" text={d.email} />
      <div className="acard"><h3>Signed in</h3><p>{d.email}</p><button className="btn o" type="button" onClick={signOut}><span>Sign out</span></button></div>
      {d.requests.length ? (
        <div className="acard">
          <h3>Your requests</h3>
          <ul className="logs">{d.requests.map((r, i) => <li key={i}>{fmt(r.created_at)}: {r.kind === 'report' ? 'Problem report' : r.kind === 'new_plan' ? 'New plan' : 'Change'} – {STATUS[r.status] || r.status}</li>)}</ul>
        </div>
      ) : null}
      <DeleteBox />
    </>
  );
}
