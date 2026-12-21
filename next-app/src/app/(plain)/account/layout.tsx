// Customer account (/account and its screens). The frame, sign-in and data loading live here and stay mounted while the
// member moves between screens: Home /account, plan /account/plan, settings /account/settings, help /account/help.
import type { ReactNode } from 'react';
import { ClientScripts } from '@/components/ClientScripts';
import { AccountProvider } from '@/components/account/AccountContext';
import { Gate } from '@/components/account/Gate';

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <meta name="robots" content="noindex,nofollow" />
      <meta name="theme-color" content="#8B1A40" />
      <link rel="manifest" href="/account.webmanifest" />
      <link rel="icon" href="/favicon.ico?v=2" sizes="48x48" />
      <link rel="icon" href="/icon-32.png?v=2" type="image/png" sizes="32x32" />
      <link rel="apple-touch-icon" href="/icon-180.png?v=2" />
      <link rel="preload" href="/fonts/zalando-sans-400.woff2" as="font" type="font/woff2" crossOrigin="" />
      <link rel="stylesheet" href="/fonts.css" precedence="default" />
      <link rel="stylesheet" href="/app.css?v=20" precedence="default" />
      <a className="skiplink" href="#top">Skip to content</a>
      <div className="appshell">
        <AccountProvider><Gate>{children}</Gate></AccountProvider>
      </div>
      <ClientScripts names={["notice", "content"]} />
    </>
  );
}
