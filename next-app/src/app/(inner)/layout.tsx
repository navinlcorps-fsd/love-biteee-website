// Frame for every inner page of the old site: language, the shared head tags, and the "subpg" body class.
// Reading the request headers makes the page render per request, so Next can put the one-time key (nonce) from src/proxy.ts on its scripts.
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { CommonHead } from '@/components/CommonHead';

export default async function InnerLayout({ children }: { children: ReactNode }) {
  await headers();
  return (
    <html lang="en-IN">
      <head><CommonHead /></head>
      <body className="subpg">{children}</body>
    </html>
  );
}
