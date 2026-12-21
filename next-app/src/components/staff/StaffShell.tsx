'use client';
// The staff frame: sidebar on laptops, bottom bar on phones. Doctors see 3 screens; admins also see Team, Data requests, Website and Errors.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useStaff } from './StaffContext';

const ic = (d: ReactNode) => <svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>;
const NAV = [
  { href: '/review', label: 'New plans', exact: true, icon: ic(<><path d="M7 3h8l4 4v14H7z" /><path d="M15 3v4h4M10 12h6M10 16h6" /></>) },
  { href: '/review/changes', label: 'Change requests', icon: ic(<path d="M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5" />) },
  { href: '/review/reviews', label: 'Reviews', icon: ic(<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />) },
  { href: '/review/team', label: 'Team', admin: true, icon: ic(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.5 3.2-5 6.5-5s5.7 1.5 6.5 5M16 4.5a3.5 3.5 0 010 7M18 15c2 .6 3.2 2 3.7 5" /></>) },
  { href: '/review/data-requests', label: 'Data requests', admin: true, icon: ic(<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>) },
  { href: '/review/website', label: 'Website', admin: true, icon: ic(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01" /></>) },
  { href: '/review/errors', label: 'Errors', admin: true, icon: ic(<path d="M12 8c-3 0-5 2-5 5s2 6 5 6 5-3 5-6-2-5-5-5zM9 8a3 3 0 016 0M3 13h4M17 13h4M5 7l3 2M19 7l-3 2M5 20l3-2M19 20l-3-2" />) },
];

export function StaffShell({ role, email, children }: { role: string; email: string; children: ReactNode }) {
  const path = usePathname(), { signOut, state } = useStaff();
  const q = state.s === 'ready' ? state.q : null;
  const items = NAV.filter(n => !n.admin || role === 'admin');
  const count = (href: string) => q ? (href === '/review' ? q.items.length : href === '/review/changes' ? q.changes.length : 0) : 0;
  return (
    <div className="shell">
      <aside className="side">
        <a className="brand lbimg" href="/" aria-label="Love biteee home"><img src="/brand/lb-logo-360w.webp" srcSet="/brand/lb-logo-360w.webp 360w, /brand/lb-logo-600w.webp 600w" sizes="200px" alt="Love biteee" width="360" height="88" /></a>
        <nav className="snav" aria-label="Staff">
          {items.map(n => {
            const on = n.exact ? path === n.href || path.startsWith('/review/plans') : path.startsWith(n.href), c = count(n.href);
            return <Link key={n.href} href={n.href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{n.icon}<span>{n.label}{c ? <b className="cnt" aria-label={c + ' waiting'}>{c}</b> : null}</span></Link>;
          })}
        </nav>
        <div className="sidefoot"><span>{email} ({role})</span><br /><button className="linkbtn acct-out" type="button" onClick={signOut}>Sign out</button></div>
      </aside>
      <main id="top" className="main">
        <div className="mobtop"><span className="fine">{email} ({role})</span><button type="button" onClick={signOut}>Sign out</button></div>
        {children}
      </main>
    </div>
  );
}
