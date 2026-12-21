'use client';
// The signed-in frame: sidebar on laptops, bottom bar on phones. Each item is a real link, so Back, Forward and reload work.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAccount } from './AccountContext';

const ic = (d: ReactNode) => <svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>;
const NAV = [
  { href: '/account', label: 'Home', exact: true, icon: ic(<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6" />) },
  { href: '/account/plan', label: 'My diet plan', icon: ic(<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16M8 14h3M8 17h6" /></>) },
  { href: '/account/history', label: 'History', icon: ic(<><path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7M4 4v4h4" /><path d="M12 8v4l3 2" /></>) },
  { href: '/account/settings', label: 'My account', icon: ic(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>) },
  { href: '/account/help', label: 'Help & support', icon: ic(<><path d="M4 14v-2a8 8 0 0116 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>) },
];

export function Shell({ email, children }: { email: string; children: ReactNode }) {
  const path = usePathname();
  const { signOut } = useAccount();
  return (
    <div className="shell">
      <aside className="side">
        <a className="brand lbimg" href="/" aria-label="Love biteee home"><img src="/brand/lb-logo-360w.webp" srcSet="/brand/lb-logo-360w.webp 360w, /brand/lb-logo-600w.webp 600w" sizes="200px" alt="Love biteee. Love &amp; Health in Every Bite." width="360" height="88" /></a>
        <nav className="snav" aria-label="My account">
          {NAV.map(n => {
            const on = n.exact ? path === n.href : path.startsWith(n.href);
            return <Link key={n.href} href={n.href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{n.icon}<span>{n.label}</span></Link>;
          })}
        </nav>
        <div className="sidefoot"><span id="who">{email}</span><br /><button className="linkbtn acct-out" type="button" onClick={signOut}>Sign out</button></div>
      </aside>
      <main id="top" className="main">
        <div className="mobtop"><span className="fine">{email}</span><button type="button" onClick={signOut}>Sign out</button></div>
        {children}
      </main>
    </div>
  );
}
