import React, { useState } from 'react';
import { CalendarClock, Printer, ReceiptText, Search, Wallet } from 'lucide-react';
import { Empty, Field, FormActions, Metric, Modal } from '../components/StudioUI.jsx';
import { labelDate, money } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
import { PageHead } from '../components/PageHead.jsx';
// Billing
export function Billing() {
  const { data, mutate } = useData();
  const [pay, setPay] = useState(null);
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const arr = (data?.bookings || []).filter(b => b.status !== 'Cancelled' && String(b.customer?.name + ' ' + b.vehicle?.plate).toLowerCase().includes(q.toLowerCase()));
  const due = arr.reduce((n, b) => n + (b.total - b.paid), 0);
  const collected = arr.reduce((n, b) => n + b.paid, 0);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const ok = await mutate(`/bookings/${pay._id}/payments`, { amount: Number(amount) }, 'POST', 'Payment recorded');
    setBusy(false);
    if (ok) {
      setPay(null);
      setAmount('');
    }
  }
  // Print a readable invoice from the current booking data.
  function print(b) {
    const windowRef = window.open('', '_blank', 'width=700,height=850');
    if (!windowRef)
      return;
    // Escape user-entered text before placing it in an HTML document.
    const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character]));
    const invoiceHtml = `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>BayFlow Invoice</title>
        <style>
          body { font: 15px Arial, sans-serif; padding: 40px; color: #172b37; }
          header { border-bottom: 3px solid #ef7c25; padding-bottom: 18px; }
          h1 { letter-spacing: 4px; margin: 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 30px; }
          td { padding: 14px; border-bottom: 1px solid #e7dfd6; }
          .right { text-align: right; }
          .note { color: #667; margin-top: 70px; }
        </style>
      </head>
      <body>
        <header>
          <h1>BAYFLOW.</h1>
          <p>Automotive Studio | Service Invoice</p>
        </header>
        <p>
          <b>Customer:</b> ${safe(b.customer?.name)}<br />
          <b>Vehicle:</b> ${safe(b.vehicle?.make)} ${safe(b.vehicle?.model)}
          (${safe(b.vehicle?.plate)})<br />
          <b>Date:</b> ${safe(b.date)} | ${safe(b.slot)}<br />
          <b>Bay:</b> ${safe(b.bay?.name)}
        </p>
        <table>
          <tr>
<td>${safe(b.service?.name)}</td>
<td class="right">${safe(money(b.total))}</td>
</tr>
          <tr>
<td>Paid</td>
<td class="right">${safe(money(b.paid))}</td>
</tr>
          <tr>
<td>
<b>Balance due</b>
</td>
<td class="right">
<b>${safe(money(b.total - b.paid))}</b>
</td>
</tr>
        </table>
        <p class="note">BayFlow — class project demonstration by Irtaza & Hashir</p>
      </body>
    </html>`;
    windowRef.document.write(invoiceHtml);
    windowRef.document.close();
    windowRef.focus();
    windowRef.print();
  }
  return <>
    <PageHead crumb="FINANCE / INVOICES" title="Every rupee. <em>Accounted for.</em>" desc="Simple service invoices and accurate payment balances." />
    <div className="metric-grid metric-grid-three">
      <Metric icon={ReceiptText} label="TOTAL INVOICED" value={money(arr.reduce((n, b) => n + b.total, 0))} note="All active bookings" />
      <Metric icon={Wallet} label="TOTAL COLLECTED" value={money(collected)} note="Recorded payments" />
      <Metric icon={CalendarClock} label="AWAITING PAYMENT" value={money(due)} note="Unpaid invoice balances" theme="sun" />
    </div>
    <div className="toolbar">
      <label className="search">
        <Search size={18} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search invoices" aria-label="Search invoices" />
      </label>
    </div>
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>CLIENT / VEHICLE</th>
            <th>DATE</th>
            <th>PACKAGE</th>
            <th>TOTAL</th>
            <th>PAID</th>
            <th>BALANCE</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {arr.map(b => <tr key={b._id}>
            <td>
              <strong>
                {b.customer?.name}
              </strong>
              <small>
                {b.vehicle?.plate}
              </small>
            </td>
            <td>
              {labelDate(b.date)}
            </td>
            <td>
              {b.service?.name}
            </td>
            <td>
              {money(b.total)}
            </td>
            <td>
              {money(b.paid)}
            </td>
            <td>
              <strong className={b.total === b.paid ? 'text-success' : 'text-due'}>
                {money(b.total - b.paid)}
              </strong>
            </td>
            <td>
              <div className="table-buttons">
                <button className="btn btn-outline btn-small" onClick={() => print(b)} title="Print invoice">
                  <Printer size={15} />
                </button>
                {b.total > b.paid && <button className="btn btn-accent btn-small" onClick={() => {
                  setPay(b);
                  setAmount(String(b.total - b.paid));
                }}>Record payment</button>}
              </div>
            </td>
          </tr>)}
        </tbody>
      </table>
      {!arr.length && <Empty title="No invoices yet" detail="Create a booking and its invoice will appear here." icon={ReceiptText} />}
    </div>{pay && <Modal title="Record a payment" subtitle={`${pay.customer?.name} · Balance ${money(pay.total - pay.paid)}`} onClose={() => setPay(null)}>
      <form onSubmit={submit} className="form-grid">
        <Field label="Amount received (PKR)">
          <input type="number" min="1" max={pay.total - pay.paid} step="1" value={amount} onChange={e => setAmount(e.target.value)} required />
        </Field>
        <div className="invoice-note">Remaining after this payment: <b>
          {money(pay.total - pay.paid - Number(amount || 0))}
        </b>
        </div>
        <FormActions busy={busy} onClose={() => setPay(null)} label="Save payment" />
      </form>
    </Modal>}</>;
}
