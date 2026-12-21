'use client';
// Reviews (all staff); Team, Data requests and Errors (admin only).
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useStaff } from './StaffContext';

export const Head = ({ title, text }: { title: string; text?: string }) => <div className="topbar"><div><h1>{title}</h1>{text ? <p>{text}</p> : null}</div></div>;

// Loads from an API and shows "Loading…" or a retry.
export function useLoad<T>(path: string) {
  const [d, setD] = useState<T | null>(null), [st, setSt] = useState<'load' | 'ok' | 'err'>('load'), [code, setCode] = useState(0);
  const load = useCallback(async () => { const r = await window.LBAuth.api<T>(path); setCode(r.status); if (r.ok) { setD(r.j); setSt('ok'); } else setSt('err'); }, [path]);
  useEffect(() => { void load(); }, [load]);
  return { d, st, code, load };
}
export function AdminOnly({ children }: { children: ReactNode }) {
  const { state } = useStaff();
  if (state.s !== 'ready' || state.q.role !== 'admin') return <><Head title="Admins only" /><div className="card"><p>Only an admin can see this screen.</p></div></>;
  return <>{children}</>;
}
const Wait = ({ st, load }: { st: 'load' | 'err'; load: () => void }) => st === 'load' ? <p role="status">Loading…</p> : <div className="card"><p>Could not load this. Check your connection.</p><button className="btn o" type="button" onClick={load}><span>Try again</span></button></div>;

type PendingReview = { id: string; rating: number; display_name: string; city?: string; body: string };
export function ReviewsView() {
  const { d, st, load } = useLoad<{ items?: PendingReview[] }>('/api/reviews?pending=1');
  const [busy, setBusy] = useState('');
  async function go(id: string, decision: 'approve' | 'reject') {
    if (busy) return; setBusy(id);
    await window.LBAuth.api('/api/reviews', { action: 'moderate', id, decision }); setBusy(''); await load();
  }
  const items = (d && d.items) || [];
  return (
    <>
      <Head title="Reviews" text={st === 'ok' && !items.length ? 'No reviews waiting.' : 'Reviews wait here until you approve them. Approved ones appear on the home page.'} />
      {st !== 'ok' ? <Wait st={st} load={load} /> : items.map(q => (
        <div className="it card" key={q.id}>
          <h3>{'★'.repeat(q.rating) + '☆'.repeat(5 - q.rating)}  {q.display_name}{q.city ? ', ' + q.city : ''}</h3>
          <p>{q.body}</p>
          <div className="acts"><button type="button" disabled={!!busy} onClick={() => { void go(q.id, 'approve'); }}>Approve</button><button className="no" type="button" disabled={!!busy} onClick={() => { void go(q.id, 'reject'); }}>Reject</button></div>
        </div>
      ))}
    </>
  );
}

type Member = { id: string; email?: string; role: string; joined?: boolean };
export function TeamView() {
  const { d, load } = useLoad<{ team?: Member[] }>('/api/team');
  const [email, setEmail] = useState(''), [role, setRole] = useState('doctor'), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function invite() {
    if (busy) return; setBusy(true); setMsg('Sending…');
    const r = await window.LBAuth.api<{ existing?: boolean; error?: string }>('/api/team', { email, role });
    setBusy(false);
    if (r.ok) { setMsg(r.j.existing ? 'That person already has an account. Their role is updated.' : 'Invite sent. They get an email with a link to set their own password.'); setEmail(''); await load(); }
    else setMsg(r.j.error === 'bad_email' ? 'Enter a valid email.' : 'Could not send the invite.');
  }
  return (
    <AdminOnly>
      <Head title="Team" />
      <div className="it card">
        <h3>Invite a team member</h3>
        <p className="meta">They get an email, open the link and choose their own password.</p>
        <label htmlFor="ti">Their email</label><input id="ti" type="email" autoComplete="off" value={email} onChange={e => setEmail(e.target.value)} />
        <label htmlFor="tr">Role</label>
        <select id="tr" value={role} onChange={e => setRole(e.target.value)}>
          <option value="doctor">Doctor (medical-condition plans)</option><option value="dietitian">Dietitian (standard plans)</option><option value="admin">Admin (everything)</option>
        </select>
        <div className="acts"><button type="button" disabled={busy} onClick={() => { void invite(); }}>Send invite</button></div>
        <p className="meta" role="status">{msg}</p>
      </div>
      <div className="it card"><h3>Team</h3>{((d && d.team) || []).map(m => <p className="meta" key={m.id}>{(m.email || m.id) + ' · ' + m.role + (m.joined ? '' : ' · invite not accepted yet')}</p>)}</div>
    </AdminOnly>
  );
}

type DataReq = { id: string; kind: string; status: string; email: string; details?: string; created_at: string };
const KIND: Record<string, string> = { access: 'Send me a copy', delete: 'Delete my data', correct: 'Correct my data' };
export function DataRequestsView() {
  const { d, st, load } = useLoad<{ items?: DataReq[] }>('/api/data-requests');
  const [busy, setBusy] = useState('');
  async function done(id: string) { if (busy) return; setBusy(id); await window.LBAuth.api('/api/data-requests', { id }); setBusy(''); await load(); }
  const items = (d && d.items) || [];
  return (
    <AdminOnly>
      <Head title="Data requests" text={st === 'ok' && !items.length ? 'No data requests.' : 'Answer each within 30 days.'} />
      {st !== 'ok' ? <Wait st={st} load={load} /> : items.map(q => {
        const days = Math.floor((Date.now() - +new Date(q.created_at)) / 86400000), isDone = q.status === 'done';
        return (
          <div className="it card" key={q.id}>
            <h3>{KIND[q.kind] || q.kind}</h3>
            <div className="meta"><span className={'tag ' + (isDone ? 'std' : days > 20 ? 'late' : 'med')}>{isDone ? 'Done' : days + ' days old'}</span> {q.email}</div>
            {q.details ? <p>{q.details}</p> : null}
            {isDone ? null : <div className="acts"><button type="button" disabled={!!busy} onClick={() => { void done(q.id); }}>Mark as done</button></div>}
          </div>
        );
      })}
    </AdminOnly>
  );
}

type ErrRow = { created_at: string; source: string; url?: string; message: string; stack?: string };
export function ErrorsView() {
  const { d, st, code, load } = useLoad<{ items?: ErrRow[] }>('/api/cms?what=errors');
  const items = (d && d.items) || [];
  return (
    <AdminOnly>
      <Head title="Errors" text={st === 'ok' && !items.length ? 'No errors recorded.' : 'Errors from the server and from visitors’ browsers, newest first. You are also emailed about new ones.'} />
      {st === 'err' && code === 503 ? <p className="meta">The content tables are not created yet. Run the 0006 SQL file in Supabase (SQL Editor), then reload.</p> : st !== 'ok' ? <Wait st={st} load={load} /> : null}
      {items.map((e, i) => (
        <div className="it card" key={i}>
          <div className="meta">{new Date(e.created_at).toLocaleString('en-IN') + ' · ' + e.source + (e.url ? ' · ' + e.url : '')}</div>
          <p className="errmsg">{e.message}</p>
          {e.stack ? <details><summary>Details</summary><pre className="stack">{e.stack}</pre></details> : null}
        </div>
      ))}
    </AdminOnly>
  );
}
