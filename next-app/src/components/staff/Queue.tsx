'use client';
// New plans and change requests: a list for each, and one screen per plan with the editor and Approve / Reject.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Day } from '@/engine/engine';
import { useStaff } from './StaffContext';
import { dueInfo, nameOf, ref, sub, type Change, type Order, type Queue } from './types';

const Head = ({ title, text }: { title: string; text?: string }) => <div className="topbar"><div><h1>{title}</h1>{text ? <p>{text}</p> : null}</div></div>;

function useQueue(): Queue {
  const { state } = useStaff();
  return state.s === 'ready' ? state.q : { role: '', items: [], changes: [] };
}
const Tags = ({ o, since, change }: { o: Order; since: string; change?: boolean }) => {
  const med = o.tier === 'review', due = dueInfo(o, since);
  return (
    <div className="meta">
      <span className={'tag ' + (med ? 'med' : 'std')}>{med ? 'Medical condition: doctor + admin' : 'Standard: admin'}</span>
      <span className={'tag ' + (due.late ? 'late' : 'std')}>{due.text}</span>
      {change ? <span className="tag med">Change request</span> : null}
    </div>
  );
};
const Who = ({ o }: { o: Order }) => (
  <div className="who"><span className="av" aria-hidden="true">{nameOf(o).trim().charAt(0).toUpperCase()}</span><div><h3>{nameOf(o)}</h3><span className="meta">Ref {ref(o.id)}</span></div></div>
);

function Tiles({ q }: { q: Queue }) {
  const late = q.items.filter(o => dueInfo(o, sub(o)).late).length, med = q.items.filter(o => o.tier === 'review').length;
  const t = (n: number, l: string, bad?: boolean) => <div className={'tile' + (bad && n ? ' bad' : '')} key={l}><b>{n}</b><small>{l}</small></div>;
  return <div className="tiles">{t(q.items.length, 'New plans')}{t(med, 'Medical (doctor)')}{t(q.changes.length, 'Change requests')}{t(late, 'Overdue', true)}</div>;
}

export function PlansList() {
  const q = useQueue();
  return (
    <>
      <Head title="New plans" text={q.items.length ? 'Oldest first. Open one to review it.' : 'Nothing waiting.'} />
      <Tiles q={q} />
      <ul className="hist">
        {q.items.map(o => (
          <li key={o.id}><Link href={'/review/plans/' + o.id}><span><Who o={o} /><Tags o={o} since={sub(o)} /></span><span className="btn o"><span>Review</span></span></Link></li>
        ))}
      </ul>
    </>
  );
}

export function ChangesList() {
  const q = useQueue();
  return (
    <>
      <Head title="Change requests" text={q.changes.length ? 'Oldest first. Open one to review it.' : 'No open requests.'} />
      <ul className="hist">
        {q.changes.map(c => (
          <li key={c.id}><Link href={'/review/changes/' + c.id}><span><Who o={c.orders} /><Tags o={c.orders} since={c.created_at} change /><span className="meta">“{c.message.slice(0, 110)}{c.message.length > 110 ? '…' : ''}”</span></span><span className="btn o"><span>Review</span></span></Link></li>
        ))}
      </ul>
    </>
  );
}

type Plan = { days: Day[] };
function Editor({ plan, setPlan, locked }: { plan: Plan; setPlan: (p: Plan) => void; locked: boolean }) {
  const [day, setDay] = useState(0);
  const d = plan.days[day];
  const edit = (fn: (days: Day[]) => void) => { const next: Plan = JSON.parse(JSON.stringify(plan)); fn(next.days); setPlan(next); };
  return (
    <div className="ed">
      <div className="days ed-days" role="group" aria-label="Days">
        {plan.days.map((x, i) => <button key={i} type="button" aria-pressed={i === day} onClick={() => setDay(i)}><span>Day {i + 1}</span><small>{x.totals.kcal} kcal</small></button>)}
      </div>
      <p className="daytotal">Day {day + 1}: {d.totals.kcal} kcal, {d.totals.p} g protein{locked ? '' : ''}</p>
      <div className="meals">
        {d.meals.map((m, mi) => (
          <div className="mealcard" key={mi}>
            <div className="band">{m.label}</div>
            <div className="edbody">
              <input className="mn" value={m.name || ''} disabled={locked} aria-label={m.label + ' name'} onChange={e => edit(ds => { ds[day].meals[mi].name = e.target.value; })} />
              {m.items.map((it, ii) => (
                <div className="row" key={it.id}>
                  <span>{it.name}</span>
                  <input type="number" min={5} max={1000} step={5} value={it.grams} disabled={locked} aria-label={it.name + ' grams'} onChange={e => edit(ds => { ds[day].meals[mi].items[ii].grams = +e.target.value; })} />
                  <span className="g">g</span>
                  <button type="button" disabled={locked} aria-label={'Remove ' + it.name} onClick={() => edit(ds => { ds[day].meals[mi].items.splice(ii, 1); })}>×</button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Review({ o, change }: { o: Order; change?: Change }) {
  const { state, reload } = useStaff(), router = useRouter();
  const role = state.s === 'ready' ? state.q.role : '';
  const [plan, setPlan] = useState<Plan>(() => JSON.parse(JSON.stringify(o.plan_json)));
  // After a save the server recomputes the numbers; pick the fresh plan up when the queue reloads.
  useEffect(() => { setPlan(JSON.parse(JSON.stringify(o.plan_json))); }, [o.plan_json]);
  const [notes, setNotes] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const med = o.tier === 'review', locked = med && role !== 'doctor', prof = o.profile || {};
  const chips: [string, unknown][] = [['Age', prof.age], ['Sex', prof.sex], ['Height', prof.height ? prof.height + ' cm' : ''], ['Weight', prof.weight ? prof.weight + ' kg' : ''], ['Goal', prof.goal], ['Diet', prof.diet], ['Allergies', (prof.allergies || []).join(', ') || 'none'], ['Health', (prof.health || []).join(', ') || 'none']];
  const back = change ? '/review/changes' : '/review';
  async function send(action: 'save' | 'approve' | 'reject') {
    if (busy) return;
    setBusy(true); setMsg('Working…');
    const r = await window.LBAuth.api<{ error?: string }>('/api/review', { id: change ? change.id : o.id, target: change ? 'change' : 'order', action, notes, plan_json: plan });
    setBusy(false);
    if (!r.ok) return setMsg(r.status === 0 ? 'No connection. Nothing was changed. Try again.' : 'Failed: ' + (r.j.error || r.status));
    if (action === 'save') { await reload(); return setMsg('Saved.'); }
    await reload(); router.push(back);
  }
  return (
    <>
      <Head title={change ? 'Change request' : 'Review plan'} />
      <p><Link className="linkbtn" href={back}>← Back to the list</Link></p>
      <div className="card it">
        <Who o={o} />
        <Tags o={o} since={change ? change.created_at : sub(o)} change={!!change} />
        {change ? <p>Customer says: “{change.message}”</p> : null}
        {!change && o.reasons && o.reasons.length ? <p className="meta">Why review: {o.reasons.join('; ')}</p> : null}
        <div className="chips">{chips.map(([k, v]) => <span className="chip2" key={k}><small>{k}</small>{String(v == null ? '' : v)}</span>)}</div>
        <Editor plan={plan} setPlan={setPlan} locked={locked} />
        <label htmlFor="notes">Notes to the customer (optional)</label>
        <textarea id="notes" rows={2} value={notes} onChange={e => setNotes(e.target.value)} />
        {locked ? <p className="meta">A doctor reviews and sends this plan. You can follow it here, or reject it.</p> : null}
        <div className="acts bar">
          {locked ? null : <button className="sv" type="button" disabled={busy} onClick={() => { void send('save'); }}>Save edits</button>}
          {locked ? null : <button type="button" disabled={busy} onClick={() => { void send('approve'); }}>{change ? 'Send updated plan' : 'Approve and send'}</button>}
          <button className="no" type="button" disabled={busy} onClick={() => { if (confirm('Reject this?')) void send('reject'); }}>Reject</button>
        </div>
        <p className="meta" role="status">{msg}</p>
      </div>
    </>
  );
}

export function PlanDetail({ id }: { id: string }) {
  const q = useQueue(), o = q.items.find(x => x.id === id);
  if (!o) return <><Head title="Review plan" /><p><Link className="linkbtn" href="/review">← Back to the list</Link></p><div className="card"><p>This plan is not waiting any more. Someone may have already sent it.</p></div></>;
  return <Review key={o.id} o={o} />;
}
export function ChangeDetail({ id }: { id: string }) {
  const q = useQueue(), c = q.changes.find(x => x.id === id);
  if (!c) return <><Head title="Change request" /><p><Link className="linkbtn" href="/review/changes">← Back to the list</Link></p><div className="card"><p>This request is not open any more.</p></div></>;
  return <Review key={c.id} o={c.orders} change={c} />;
}
