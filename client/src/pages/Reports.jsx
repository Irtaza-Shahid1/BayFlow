import { CalendarDays, CircleCheck, ReceiptText, Wallet } from 'lucide-react';
import { Metric } from '../components/StudioUI.jsx';
import { dateAtStudio, labelDate, money } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
import { PageHead } from '../components/PageHead.jsx';
// Reports
export function Reports() {
  const { data, selectedDate, setSelectedDate } = useData();
  const bookings = (data?.bookings || []).filter(b => b.status !== 'Cancelled');
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() - 6 + i);
    const key = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    return {
      date: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      total: bookings.flatMap(b => b.payments || []).filter(p => (String(p.date).length === 10 ? String(p.date) : dateAtStudio(p.date)) === key).reduce((n, p) => n + p.amount, 0)
    };
  });
  const max = Math.max(1, ...days.map(d => d.total));
  const completed = bookings.filter(b => b.status === 'Completed').length;
  const due = bookings.reduce((n, b) => n + b.total - b.paid, 0);
  const todayPaid = days.at(-1)?.total || 0;
  return <>
    <PageHead crumb="INSIGHTS / REPORTS" title="The numbers <em>behind the shine.</em>" desc="Simple, reliable workshop insights without complicated analytics." />
    <div className="toolbar">
      <label className="date-control">
        <CalendarDays size={17} />
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
      </label>
      <span className="toolbar-counter">7-DAY REPORT ENDING {labelDate(selectedDate).toUpperCase()}</span>
    </div>
    <div className="metric-grid metric-grid-three">
      <Metric icon={Wallet} label="COLLECTED ON DATE" value={money(todayPaid)} note="Payments, not total invoices" theme="sun" />
      <Metric icon={CircleCheck} label="COMPLETED JOBS" value={String(completed).padStart(2, '0')} note="All completed services" />
      <Metric icon={ReceiptText} label="UNPAID BALANCES" value={money(due)} note="Across active bookings" />
    </div>
    <div className="split-content reports-grid">
      <section className="surface-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">REVENUE / LAST 7 DAYS</span>
            <h3>Daily collections</h3>
            <p>Only payments received on each day.</p>
          </div>
          <div className="chart-totals">
            {money(days.reduce((n, d) => n + d.total, 0))}
            <small>7-DAY TOTAL</small>
          </div>
        </div>
        <div className="bar-chart">
          {days.map(d => <div className="bar-column" key={d.date}>
            <div className="bar-track" title={`${d.date}: ${money(d.total)}`}>
              <div style={{ height: `${d.total === 0 ? 3 : Math.max(8, d.total / max * 100)}%` }} className="bar-fill" />
            </div>
            <span>
              {d.label}
            </span>
          </div>)}
        </div>
      </section>
      <section className="surface-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">SERVICE PERFORMANCE</span>
            <h3>Most booked services</h3>
            <p>All time, non-cancelled reservations.</p>
          </div>
        </div>
        {(data?.services || []).map(s => {
          const count = bookings.filter(b => String(b.service?._id) === String(s._id)).length;
          const pct = Math.max(0, count / Math.max(1, bookings.length) * 100);
          return <div className="service-performance" key={s._id}>
            <div>
              <strong>
                {s.name}
              </strong>
              <span>{count} jobs</span>
            </div>
            <div className="performance-track">
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>;
        })}
      </section>
    </div>
  </>;
}
