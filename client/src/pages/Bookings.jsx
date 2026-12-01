import React, { useState } from 'react';
import { ArrowRight, CalendarDays, CarFront, Plus, Search, Sparkles, UsersRound } from 'lucide-react';
import { Empty, Pill } from '../components/StudioUI.jsx';
import { STATUS, money } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
import { Photo, getPhoto } from '../components/Photo.jsx';
import { PageHead } from '../components/PageHead.jsx';
// Bookings
export function Bookings({ onBook }) {
  const { data, selectedDate, setSelectedDate } = useData();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const bookings = (data?.bookings || []).filter(b => b.date === selectedDate && String(b.customer?.name + ' ' + b.vehicle?.plate + ' ' + b.vehicle?.make).toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || b.status === filter));
  return <>
    <PageHead crumb="OPERATIONS / BOOKINGS" title="Booking <em>calendar.</em>" desc="One studio. Three bays. No double bookings." action={<button onClick={onBook} className="btn btn-dark">
      <Plus size={17} /> New booking</button>} />
    <div className="toolbar">
      <label className="search">
        <Search size={18} />
        <input aria-label="Search bookings" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, plate or car" />
      </label>
      <label className="date-control">
        <CalendarDays size={17} />
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
      </label>
      <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Booking status">
        <option>All</option>
        {[...STATUS, 'Cancelled'].map(s => <option key={s}>
          {s}
        </option>)}
      </select>
    </div>
    <div className="booking-grid">
      {bookings.map(b => <BookingCard key={b._id} booking={b} />)}
      {!bookings.length && <div className="full-column">
        <Empty title="No matching bookings" detail="Change your filters or book the first appointment." icon={CalendarDays} />
      </div>}
    </div>
  </>;
}
// Booking Card
export function BookingCard({ booking: b }) {
  const { mutate } = useData();
  const [busy, setBusy] = useState(false);
  async function cancel() {
    if (!window.confirm('Cancel this appointment and free the bay?'))
      return;
    setBusy(true);
    await mutate(`/bookings/${b._id}/status`, { status: 'Cancelled' }, 'PATCH', 'Booking cancelled');
    setBusy(false);
  }
  async function advance() {
    const idx = STATUS.indexOf(b.status);
    if (idx === -1 || idx === STATUS.length - 1)
      return;
    setBusy(true);
    await mutate(`/bookings/${b._id}/status`, { status: STATUS[idx + 1] }, 'PATCH', 'Job moved to ' + STATUS[idx + 1]);
    setBusy(false);
  }
  return <article className="booking-card">
    <div className="booking-photo">
      <Photo src={getPhoto(b.vehicle)} alt={b.vehicle?.make + ' ' + b.vehicle?.model} />
      <span className="photo-corner">
        {b.vehicle?.plate}
      </span>
    </div>
    <div className="booking-body">
      <div className="booking-title-row">
        <div>
          <small>APPOINTMENT / {b.slot}</small>
          <h3>
            {b.vehicle?.make}{" "}
            {b.vehicle?.model}
          </h3>
        </div>
        <Pill status={b.status} />
      </div>
      <div className="booking-info">
        <span>
          <UsersRound size={15} />
          {b.customer?.name}
        </span>
        <span>
          <Sparkles size={15} />
          {b.service?.name}
        </span>
        <span>
          <CarFront size={15} />
          {b.bay?.name}
        </span>
      </div>
      <div className="booking-bottom">
        <div>
          <small>PACKAGE TOTAL</small>
          <strong>
            {money(b.total)}
          </strong>
        </div>
        {STATUS.indexOf(b.status) >= 0 && b.status !== 'Completed' ? <div className="booking-actions">
          {b.status === 'Booked' && <button disabled={busy} onClick={cancel} className="btn btn-quiet btn-small">Cancel</button>}
          <button disabled={busy} onClick={advance} className="btn btn-outline">
            {busy ? 'Updating…' : 'Advance job'}
            <ArrowRight size={16} />
          </button>
        </div> : <span className="done-note">
          {b.status === 'Completed' ? '✓ Finished' : 'Closed'}
        </span>}
      </div>
    </div>
  </article>;
}
