'use client';
// Report a problem (free for 7 days) or pay for a change. Payment goes through Razorpay; the server decides what is owed.
import { useRef, useState } from 'react';
import { useAccount } from './AccountContext';
import { fmt, type ChangeReply, type Order, type Req } from './types';

function openCheckout(j: ChangeReply, done: () => void, dismissed: () => void) {
  if (j.mode !== 'live') return done();
  const open = () => new window.Razorpay({ key: j.keyId, order_id: j.razorpayOrderId, amount: j.amount, currency: 'INR', name: 'Love biteee', prefill: { email: window.LBAuth.email() }, handler: done, modal: { ondismiss: dismissed } }).open();
  if (window.Razorpay) return open();
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = open; document.head.append(s);
}

export function ChangeBox({ order, requests, price }: { order: Order; requests: Req[]; price: number }) {
  const { reload } = useAccount();
  const [text, setText] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const sending = useRef(false); // a state flag is too slow: two quick taps both see busy=false
  // One key per request. A retry after a lost connection sends the same key, so the server answers with the same payment and never opens a second one.
  const key = useRef<{ sig: string; id: string } | null>(null);
  const keyFor = (body: Record<string, unknown>) => {
    const sig = JSON.stringify([body.action, body.order_id, body.message, body.kind]);
    if (!key.current || key.current.sig !== sig) key.current = { sig, id: (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Date.now().toString(16) + '-' + Math.random().toString(16).slice(2) + '-0000000000') };
    return key.current.id;
  };
  const open = requests.find(r => r.order_id === order.id && (r.status === 'open' || r.status === 'awaiting_payment'));
  const free = Date.now() <= +new Date(order.free_until);
  const send = (body: Record<string, unknown>) => {
    if (sending.current) return;
    sending.current = true; setBusy(true); setErr('');
    window.LBAuth.api<ChangeReply>('/api/account', { ...body, idem: keyFor(body) }).then(r => {
      const ERR: Record<string, string> = { window_closed: 'The free 7 days ended. Reload to request a ₹' + price + ' change.', already_open: 'You already have an open request.', slow_down: 'Too many tries. Wait a few minutes.', busy: 'We are already setting this up. Wait a few seconds and try again. You will not be charged twice.' };
      if (!r.ok) { sending.current = false; setBusy(false); setErr(r.status === 0 ? 'No connection. Nothing was charged. Try again.' : (r.j.error && ERR[r.j.error]) || 'Something went wrong. Nothing was charged.'); return; }
      openCheckout(r.j, () => { sending.current = false; key.current = null; setBusy(false); void reload(); }, () => { sending.current = false; setBusy(false); void reload(); });
    });
  };
  if (open && open.status === 'awaiting_payment') return (
    // The payment window was closed before paying: say so and let them finish (the server hands back the same payment).
    <div className="acard">
      <h3>Payment not finished</h3><p>“{open.message}”</p>
      <p className="fine">Your request reaches our team once the ₹{price} payment goes through.</p>
      <p className="err" role="alert">{err}</p>
      <button className="btn" type="button" disabled={busy} onClick={() => send({ action: 'change', order_id: order.id, message: open.message, kind: open.kind === 'new_plan' ? 'new_plan' : 'paid_change' })}><span>Pay ₹{price} to send it</span></button>
    </div>
  );
  if (open) return (
    <div className="acard"><h3>Your request is with our team</h3><p>“{open.message}”</p><p className="fine">Sent {fmt(open.created_at)}. We will email you when your updated plan is ready.</p></div>
  );
  return (
    <div className="acard">
      <h3>{free ? 'Problem with your plan?' : 'Need a change?'}</h3>
      <p>{free ? 'Tell us what is wrong. Changes are free until ' + fmt(order.free_until) + '. We change your plan for free.' : 'The free 7 days ended on ' + fmt(order.free_until) + '. Every change or new plan now costs ₹' + price + ', each time.'}</p>
      <textarea rows={3} maxLength={800} aria-label="What is wrong or what do you want changed" value={text} onChange={e => setText(e.target.value)}
        placeholder={free ? 'What is the problem? For example: I cannot eat paneer.' : 'What would you like changed?'} />
      <p className="err" role="alert">{err}</p>
      <button className="btn" type="button" disabled={busy} onClick={() => {
        if (text.trim().length < 5) return setErr('Please write a few words.');
        send(free ? { action: 'report', order_id: order.id, message: text } : { action: 'change', order_id: order.id, message: text, kind: 'paid_change' });
      }}><span>{free ? 'Report a problem' : 'Pay ₹' + price + ' and request'}</span></button>
    </div>
  );
}
