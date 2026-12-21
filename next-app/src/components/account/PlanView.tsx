'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MealCards, PageHead, todayIndex, useData } from './parts';
import { dueText, fmt, statusOf, type Order, type PlanJson } from './types';

function PdfButton({ order, plan, email, days, label, file }: { order: Order; plan: PlanJson; email: string; days: PlanJson['days']; label: string; file: string }) {
  const [busy, setBusy] = useState(false);
  function run() {
    const t = plan.targets; setBusy(true);
    fetch('/api/plan-pdf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: email.split('@')[0], planName: 'Love biteee plan', days, targets: { kcal: t.kcal, protein: t.protein, carbs: t.carbs, fat: t.fat }, tips: order.tips || [] }) })
      .then(r => { if (!r.ok) throw new Error('pdf'); return r.blob(); })
      .then(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = file; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); })
      .catch(() => window.print())
      .finally(() => setBusy(false));
  }
  return <button className="btn o" type="button" disabled={busy} onClick={run}><span>{busy ? 'Preparing PDF…' : label}</span></button>;
}

function PlanDays({ order, plan, email, current }: { order: Order; plan: PlanJson; email: string; current?: boolean }) {
  // The newest plan opens on today's day; older plans open on Day 1.
  const [day, setDay] = useState(current && order.sent_at ? todayIndex(order.sent_at, plan.days.length) : 0);
  const d = plan.days[day];
  return (
    <div className="aplan">
      <div className="days" role="group" aria-label="Days">
        {plan.days.map((_, i) => <button key={i} type="button" aria-pressed={i === day} onClick={() => setDay(i)}>Day {i + 1}</button>)}
      </div>
      <div className="dayblock">
        <MealCards day={d} />
        <p className="daytotal">Day total: {d.totals.kcal} kcal, {d.totals.p} g protein</p>
      </div>
      {order.tips && order.tips.length ? <div className="tips"><h4>Tips for you</h4><ul>{order.tips.map((t, i) => <li key={i}>{t}</li>)}</ul></div> : null}
      <p className="acts">
        <PdfButton order={order} plan={plan} email={email} days={[d]} label={'Download Day ' + (day + 1)} file={'love-biteee-day-' + (day + 1) + '.pdf'} />
        <PdfButton order={order} plan={plan} email={email} days={plan.days} label="Download the full week" file="love-biteee-plan.pdf" />
      </p>
    </div>
  );
}

export function PlanCard({ o, email, current }: { o: Order; email: string; current?: boolean }) {
  const ready = statusOf(o) === 'Ready';
  return (
    <div className="card">
      <div className="ahead"><h2>Plan ordered {fmt(o.created_at)}</h2><span className={'badge ' + (ready ? 'g' : 'a')}>{statusOf(o)}</span></div>
      <p className="fine">Reference {o.id.slice(0, 8).toUpperCase()}{o.sent_at ? '. Sent ' + fmt(o.sent_at) + '. Free changes until ' + fmt(o.free_until) + '.' : ''}</p>
      {o.amount_inr && o.status !== 'draft' && o.status !== 'failed' ? <p className="fine"><Link href={'/account/history/' + o.id + '/receipt'}>Payment receipt</Link></p> : null}
      {o.plan_json ? <PlanDays key={o.id} order={o} plan={o.plan_json} email={email} current={current} /> : o.status === 'failed'
        ? <p>We could not approve this plan. We will contact you, and you can ask for a full refund (see Refunds and changes). Your order reference is {o.id.slice(0, 8).toUpperCase()}.</p>
        : <div><p>{dueText(o)}</p><p className="fine">{o.tier === 'review' ? 'A doctor reviews every plan for a medical condition or allergy before it is sent.' : 'If this takes more than a few minutes, our team is checking it. We will email you.'}</p></div>}
    </div>
  );
}

const EMPTY = <div className="card"><h2>No plan yet</h2><p>When you order a plan it appears here. Use the same email.</p><a className="btn" href="/create-plan"><span>Start my plan</span></a></div>;

// The newest plan. Older plans are under History.
export function PlanView() {
  const d = useData();
  const o = d.orders[0];
  return (
    <>
      <PageHead title="My diet plan" text="Your latest personalised weekly meal plan." />
      {o ? <PlanCard o={o} email={d.email} current /> : EMPTY}
      {d.orders.length > 1 ? <p><Link className="btn o" href="/account/history"><span>Past plans ({d.orders.length - 1})</span></Link></p> : null}
    </>
  );
}

export function HistoryView() {
  const d = useData();
  return (
    <>
      <PageHead title="History" text="Every plan you have bought. Open any one to see it again or download the PDF." />
      {d.orders.length ? (
        <ul className="hist">
          {d.orders.map((o, i) => (
            <li key={o.id}>
              <Link href={'/account/history/' + o.id}>
                <span><b>{fmt(o.created_at)}{i === 0 ? ' (latest)' : ''}</b><small>Reference {o.id.slice(0, 8).toUpperCase()}{o.plan_json ? ' · ' + o.plan_json.targets.kcal + ' kcal a day' : ''}</small></span>
                <span className={'badge ' + (statusOf(o) === 'Ready' ? 'g' : 'a')}>{statusOf(o)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : EMPTY}
    </>
  );
}

export function HistoryDetail({ id }: { id: string }) {
  const d = useData();
  const o = d.orders.find(x => x.id === id);
  return (
    <>
      <PageHead title="Past plan" text="" />
      <p><Link className="linkbtn" href="/account/history">← All plans</Link></p>
      {o ? <PlanCard o={o} email={d.email} /> : <div className="card"><p>We could not find that plan on your account.</p></div>}
    </>
  );
}

export function ReceiptView({ id }: { id: string }) {
  const d = useData();
  const o = d.orders.find(x => x.id === id);
  if (!o || !o.amount_inr) return (
    <>
      <PageHead title="Payment receipt" />
      <p><Link className="linkbtn" href="/account/history">← All plans</Link></p>
      <div className="card"><p>We could not find that payment on your account.</p></div>
    </>
  );
  return (
    <>
      <PageHead title="Payment receipt" />
      <p className="acts"><Link className="linkbtn" href={'/account/history/' + o.id}>← Back to the plan</Link></p>
      <div className="card receipt">
        <h2>Love biteee</h2>
        <dl>
          <dt>Receipt for</dt><dd>{d.email}</dd>
          <dt>Order reference</dt><dd>{o.id.slice(0, 8).toUpperCase()}</dd>
          <dt>Order date</dt><dd>{fmt(o.created_at)}</dd>
          <dt>Item</dt><dd>Personalised diet plan</dd>
          <dt>Amount paid</dt><dd>₹{o.amount_inr}</dd>
        </dl>
        <p className="fine">This is a payment receipt. For a tax invoice, contact us from Help &amp; support.</p>
        <button className="btn o" type="button" onClick={() => window.print()}><span>Print or save as PDF</span></button>
      </div>
    </>
  );
}
