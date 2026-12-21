'use client';
import Link from 'next/link';
import { InstallCard } from './InstallCard';
import { MealCards, PageHead, todayIndex, useData } from './parts';
import { dueText, fmt, statusOf } from './types';

export function HomeView() {
  const d = useData();
  const cur = d.orders[0];
  const name = d.email.split('@')[0];
  if (!cur) return (
    <>
      <PageHead title={'Welcome, ' + name + '.'} text="Your plan and changes in one place." />
      <div className="card"><h2>No plan yet</h2><p>When you order a plan it appears here. Use the same email.</p><a className="btn" href="/create-plan"><span>Start my plan</span></a></div>
    </>
  );
  const ready = statusOf(cur) === 'Ready', step = 2;
  const plan = cur.plan_json, t = plan?.targets, dayNo = plan && cur.sent_at ? todayIndex(cur.sent_at, plan.days.length) : 0, d1 = plan?.days[dayNo];
  const steps = ['Ordered', cur.tier === 'review' ? 'In review' : 'Preparing', 'Ready'];
  const tiles: [string, string, string][] = t ? [[String(t.kcal), 'kcal a day', 'k'], [t.protein + ' g', 'protein', 'p'], [t.carbs + ' g', 'carbs', 'c'], [t.fat + ' g', 'fat', 'f']] : [];
  if (t && t.fibre != null) tiles.push([t.fibre + ' g', 'fibre', 'c']);
  if (t && t.bmi != null) tiles.push([t.bmi.toFixed(1), 'BMI', 'k']);
  if (t && t.bmr != null) tiles.push([t.bmr + ' kcal', 'BMR (at rest)', 'f']);
  return (
    <>
      <PageHead title={'Welcome back, ' + name + '.'} text="Your plan and changes in one place." />
      <div className="hero photo">
        <span className={'badge ' + (ready ? 'g' : 'a')}>{statusOf(cur)}</span>
        <h2>{ready ? 'Your plan is ready' : 'We are preparing your plan'}</h2>
        <p>{ready ? 'Made for your food, your goal and your budget.' : dueText(cur)}</p>
        {ready && cur.free_until ? <p className="fine">You can change it for free until {fmt(cur.free_until)}.</p> : null}
        <Link className="btn gold" href="/account/plan"><span>{ready ? 'View my diet plan →' : 'See plan status →'}</span></Link>
      </div>
      {!ready ? <div className="card">
        <ol className="steps" aria-label="Plan progress">
          {steps.map((s, i) => <li key={s} className={i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''}><i>{i + 1 < step ? '✓' : String(i + 1)}</i>{s}</li>)}
        </ol>
      </div> : null}
      {t && d1 ? (
        <>
          <div className="tiles">{tiles.map(([n, l, c]) => <div className={'tile ' + c} key={l}><b>{n}</b><small>{l}</small></div>)}</div>
          {t.weeks && t.maintenance != null ? <p className="fine goaltime">Your goal: {t.kcal < t.maintenance ? 'lose ' : 'gain '}{t.goalKg} kg — about {t.weeks} weeks at a steady, safe pace. These are estimates, not medical advice.</p> : null}
          <div>
              <h2 className="sechead">Today, Day {dayNo + 1} of {plan?.days.length}</h2>
              <MealCards day={d1} />
              <p className="daytotal">Day total: {d1.totals.kcal} kcal, {d1.totals.p} g protein</p>
            </div>
        </>
      ) : null}
      <InstallCard />
    </>
  );
}
