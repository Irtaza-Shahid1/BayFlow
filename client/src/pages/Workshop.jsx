import React, { useState } from 'react';
import { ArrowRight, CalendarDays, CarFront, CircleCheck, Plus, ShieldCheck } from 'lucide-react';
import { Pill, cx } from '../components/StudioUI.jsx';
import { SLOTS, STATUS } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
import { Photo, getPhoto } from '../components/Photo.jsx';
import { PageHead } from '../components/PageHead.jsx';
// Workshop
export function Workshop({ onBay, onBook }) {
  const { data, selectedDate, setSelectedDate, mutate } = useData();
  const [slot, setSlot] = useState('09:00');
  const [busy, setBusy] = useState('');
  const bays = data?.bays || [];
  const jobs = (data?.bookings || []).filter(b => b.date === selectedDate && b.slot === slot && b.status !== 'Cancelled');
  async function step(b) {
    const to = STATUS[STATUS.indexOf(b.status) + 1];
    if (!to)
      return;
    setBusy(b._id);
    await mutate(`/bookings/${b._id}/status`, { status: to }, 'PATCH', `Moved to ${to}`);
    setBusy('');
  }
  return <>
    <PageHead crumb="LIVE OPERATIONS / WORKSHOP" title="The workshop <em>floor.</em>" desc="A clear snapshot of each bay for the selected time window." action={<button className="btn btn-dark" onClick={onBay}>
      <Plus size={17} /> Add bay</button>} />
    <div className="toolbar">
      <label className="date-control">
        <CalendarDays size={17} />
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
      </label>
      <div className="segmented" aria-label="Workshop time window">
        {SLOTS.map(s => <button className={cx(slot === s && 'selected')} aria-pressed={slot === s} onClick={() => setSlot(s)} key={s}>
          {s}
        </button>)}
      </div>
    </div>
    <div className="floor-grid">
      {bays.map((bay, i) => {
        const b = jobs.find(x => String(x.bay?._id) === String(bay._id));
        return <article className={cx('floor-bay', b && 'occupied')} key={bay._id}>
          <div className="floor-bay-header">
            <span className="eyebrow">GARAGE / {String(i + 1).padStart(2, '0')}</span>
            <span className={cx('bay-availability', b && 'occupied')}>
              <i />
              {b ? 'IN USE' : 'AVAILABLE'}
            </span>
          </div>
          <div className="floor-visual">
            {b ? <Photo src={getPhoto(b.vehicle)} alt={b.vehicle?.make} /> : <CarFront size={105} strokeWidth={0.7} />}
            <span className="floor-number">0{i + 1}</span>
          </div>
          <div className="floor-bay-body">
            <h3>
              {bay.name}
            </h3>
            <p>
              {b ? `${b.vehicle?.make} ${b.vehicle?.model} · ${b.vehicle?.plate}` : 'No vehicle assigned to this window.'}
            </p>
            {b ? <>
              <Pill status={b.status} />
              <div className="job-progress">
                <span style={{ width: `${(STATUS.indexOf(b.status) + 1) * 20}%` }} />
              </div>
              <div className="floor-footer">
                <small>
                  {b.service?.name}
                </small>
                {b.status !== 'Completed' && <button className="btn btn-accent btn-small" disabled={!!busy} onClick={() => step(b)}>Next stage <ArrowRight size={14} />
                </button>}
              </div>
            </> : <div className="free-hint">
              <CircleCheck size={16} /> Available for a new booking
              <button type="button" className="btn btn-accent btn-small" onClick={() => onBook({ bay: bay._id, slot, date: selectedDate })}>Book this bay <ArrowRight size={14} />
              </button>
            </div>}
          </div>
        </article>;
      })}
    </div>
    <section className="note-box">
      <ShieldCheck size={20} />
      <div>
        <strong>How the floor works</strong>
        <p>Each bay has three fixed appointment windows: 09:00, 12:00 and 15:00. The backend refuses overlapping reservations for the same bay or vehicle. Job progress follows Booked → In service → Quality check → Ready → Completed.</p>
      </div>
    </section>
  </>;
}
