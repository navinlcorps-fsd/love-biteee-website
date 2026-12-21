// Frame for the home page, the plan builder and the review dashboard: plain body, each page brings its own head tags.
import type { ReactNode } from 'react';
import { headers } from 'next/headers';

export default async function PlainLayout({ children }: { children: ReactNode }) {
  await headers();
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
