'use client';
import { ChangeBox } from './ChangeBox';
import { PageHead, useData } from './parts';

export function HelpView() {
  const d = useData();
  const o = d.orders.find(x => x.status === 'sent'); // the latest plan that has been delivered
  return (
    <>
      <PageHead title="Help & support" text="We reply within 24 to 48 hours." />
      {o ? <ChangeBox order={o} requests={d.requests} price={d.price || 99} /> : null}
      <div className="grid3">
        <div className="card"><h3>Contact us</h3><p className="fine">Questions about your plan or an order.</p><a className="btn o" href="/contact">Contact</a></div>
        <div className="card"><h3>Refunds and changes</h3><p className="fine">Free changes for 7 days. How refunds work.</p><a className="btn o" href="/refund">Refund and change policy</a></div>
        <div className="card"><h3>Your data</h3><p className="fine">Ask for a copy of your data or ask us to delete it.</p><a className="btn o" href="/data-request">Data requests</a></div>
      </div>
    </>
  );
}
