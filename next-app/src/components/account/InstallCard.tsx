'use client';
// "Add to home screen": the browser's own install prompt on Android and desktop Chrome, a short how-to on iPhone. Hidden once installed or dismissed.
import { useEffect, useState } from 'react';

type Ev = Event & { prompt: () => Promise<unknown> };
const KEY = 'lb_install_hide';

export function InstallCard() {
  const [ev, setEv] = useState<Ev | null>(null), [ios, setIos] = useState(false), [hide, setHide] = useState(true);
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;
    if (standalone || localStorage.getItem(KEY)) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && /safari/i.test(navigator.userAgent));
    setHide(false);
    const on = (e: Event) => { e.preventDefault(); setEv(e as Ev); };
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);
  if (hide || (!ev && !ios)) return null;
  const close = () => { localStorage.setItem(KEY, '1'); setHide(true); };
  return (
    <div className="card install">
      <h3>Keep your plan on your phone</h3>
      <p className="fine">{ev ? 'Add Love biteee to your home screen to open today\u2019s meals in one tap.' : 'Tap the Share button, then \u201cAdd to Home Screen\u201d, to open today\u2019s meals in one tap.'}</p>
      <p className="acts">
        {ev ? <button className="btn" type="button" onClick={() => { void ev.prompt(); close(); }}><span>Add to home screen</span></button> : null}
        <button className="linkbtn" type="button" onClick={close}>Not now</button>
      </p>
    </div>
  );
}
