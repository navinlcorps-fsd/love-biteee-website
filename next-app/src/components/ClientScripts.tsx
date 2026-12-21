'use client';
// Runs the page's browser behaviour (menu, language switch, plan builder, sign-in...) once the page is interactive.
// The scripts are TypeScript in src/client, built to /<name>.js by scripts/build-client.mjs. They load in the page's original order,
// after React has finished taking over the page, so they never change markup React is still checking.
import { useEffect } from 'react';
import { CLIENT_VERSION } from '@/lib/clientVersion';

function load(name: string): Promise<void> {
  return new Promise(resolve => {
    const s = document.createElement('script');
    s.src = '/' + name + '.js?v=' + CLIENT_VERSION;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.body.appendChild(s);
  });
}

export function ClientScripts({ names }: { names: string[] }) {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const name of names) {
        if (cancelled) return;
        await load(name);
      }
    })();
    return () => { cancelled = true; };
  }, [names]);
  return null;
}
