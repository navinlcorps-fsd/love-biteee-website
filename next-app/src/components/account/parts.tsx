'use client';
import type { Day } from '@/engine/engine';
import { useAccount } from './AccountContext';
import type { Account } from './types';

// The signed-in account. The Gate only renders screens when it is ready, so the fallback is never seen.
export function useData(): Account {
  const { state } = useAccount();
  return state.s === 'ready' ? state.data : { email: '', orders: [], requests: [], logs: [] };
}

export function PageHead({ title, text }: { title: string; text?: string }) {
  return <div className="topbar"><div><h1>{title}</h1>{text ? <p>{text}</p> : null}</div></div>;
}

export function MealCards({ day }: { day: Day }) {
  return (
    <div className="meals">
      {day.meals.map((m, i) => {
        const kc = m.items.reduce((s, it) => s + it.kcal, 0);
        return (
          <div className="mealcard" key={i}>
            <div className="band">{m.label}<span>{Math.round(kc)} kcal</span></div>
            {m.name ? <h4>{m.name}</h4> : null}
            <ul>{m.items.map((it, k) => <li key={k}>{(it.pieces ? it.pieces + ' ' + (it.pieceName || '') + ' ' : '') + it.name}<span>{it.grams} g</span></li>)}</ul>
          </div>
        );
      })}
    </div>
  );
}

// The plan repeats every 7 days: day 1 is the day it was sent. Calendar days, in the member's own time zone.
export function todayIndex(sent: string, n: number) {
  const a = new Date(sent), b = new Date();
  const days = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 864e5);
  return Math.max(0, days) % n;
}
