// Staff area (/review) for doctors and admins. The frame, sign-in, two-step check and queue live here and stay mounted while staff
// move between screens, so Back, Forward and reload work. Doctors see New plans, Change requests and Reviews; admins also see
// Team, Data requests, Website and Errors.
import type { ReactNode } from 'react';
import { StaffProvider } from '@/components/staff/StaffContext';
import { StaffGate } from '@/components/staff/StaffGate';

export default function ReviewLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <meta name="robots" content="noindex,nofollow" />
      <meta name="theme-color" content="#8B1A40" />
      <link rel="icon" href="/favicon.ico?v=2" sizes="48x48" />
      <link rel="preload" href="/fonts/zalando-sans-400.woff2" as="font" type="font/woff2" crossOrigin="" />
      <link rel="stylesheet" href="/fonts.css" precedence="default" />
      <link rel="stylesheet" href="/app.css?v=20" precedence="default" />
      <a className="skiplink" href="#top">Skip to content</a>
      <div className="appshell">
        <StaffProvider><StaffGate>{children}</StaffGate></StaffProvider>
      </div>
    </>
  );
}
