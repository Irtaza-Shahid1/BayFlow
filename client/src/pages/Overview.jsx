import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, CalendarCheck, CalendarClock, CalendarDays, CarFront, ChevronLeft, ChevronRight, Plus, TrendingUp, Wallet, Wrench } from 'lucide-react';
import { Empty, Metric, Pill, cx } from '../components/StudioUI.jsx';
import { PHOTO, dateAtStudio, labelDate, money } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
import { Photo, getPhoto } from '../components/Photo.jsx';
// Overview
export function Overview({ onBook }) {
  const { data, loading, selectedDate, setSelectedDate } = useData();
  const navigate = useNavigate();
  const [heroIndex, setHeroIndex] = useState(0);
  const HEROES = [
    {
      photo: PHOTO.hero,
      eyebrow: 'THE STUDIO',
      title: 'Clear bookings.',
      accent: 'Better service.',
      description: 'See which bay is free, what is next and what every customer owes.'
    },
    {
      photo: PHOTO.sport,
      eyebrow: 'THE BOOKINGS',
      title: 'Keep cars moving.',
      accent: 'Stay in control.',
      description: 'Every appointment has a bay, a time and a service package.'
    },
    {
      photo: PHOTO.wash,
      eyebrow: 'THE FINISH',
      title: 'Track the details.',
      accent: 'Finish strong.',
      description: 'Follow each job from arrival through quality check to collection.'
    }
  ];
  const hero = HEROES[heroIndex];
  const { bookings = [], bays = [], customers = [], vehicles = [] } = data || {};
  const active = bookings.filter(b => b.date === selectedDate && b.status !== 'Cancelled');
  const collected = bookings.flatMap(b => b.payments || []).filter(p => (String(p.date).length === 10 ? String(p.date) : dateAtStudio(p.date)) === selectedDate).reduce((n, p) => n + p.amount, 0);
  const outstanding = bookings.filter(b => b.status !== 'Cancelled').reduce((n, b) => n + b.total - b.paid, 0);
  return <>
    <div className="page-intro">
      <div>
        <p className="eyebrow">
          <span className="accent-line" /> WORKSPACE / OVERVIEW</p>
        <h1>Your studio, <em>at a glance.</em>
        </h1>
        <p>The bookings, cars and payments that need your attention.</p>
      </div>
      <div className="page-actions">
        <label className="date-control">
          <CalendarDays size={17} />
          <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
        </label>
        <button className="btn btn-dark" onClick={onBook}>
          <Plus size={17} /> New booking</button>
      </div>
    </div>
    <div className="dashboard-hero">
      <div className="hero-media" key={hero.photo}>
        <Photo src={hero.photo} alt={`Real editorial automotive photograph: ${hero.eyebrow.toLowerCase()}`} />
      </div>
      <div className="hero-veil" />
      <div className="hero-content">
        <span className="hero-kicker">
          <span />
          {hero.eyebrow}
        </span>
        <h2>
          {hero.title}
          <br />
          <em>
            {hero.accent}
          </em>
        </h2>
        <p>
          {hero.description}
        </p>
        <button onClick={onBook} className="hero-button">Book a session <ArrowUpRight size={18} />
        </button>
      </div>
      <div className="hero-counter">
        <button className="hero-carousel-btn" onClick={() => setHeroIndex(i => (i + 2) % 3)} aria-label="Previous photo">
          <ChevronLeft size={16} />
        </button>
        <span>{String(heroIndex + 1).padStart(2, '0')} / 03</span>
        <div className="hero-track">
          <i style={{ width: `${(heroIndex + 1) / 3 * 100}%` }} />
        </div>
        <button className="hero-carousel-btn" onClick={() => setHeroIndex(i => (i + 1) % 3)} aria-label="Next photo">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
    <div className="metric-grid">
      <Metric icon={CalendarCheck} label="BOOKINGS TODAY" value={active.length.toString().padStart(2, '0')} note="Scheduled for this date" theme="sun" />
      <Metric icon={Wrench} label="ACTIVE JOBS" value={active.filter(b => ['In service', 'Quality check'].includes(b.status)).length.toString().padStart(2, '0')} note="Currently on the floor" />
      <Metric icon={Wallet} label="PAYMENTS RECEIVED" value={money(collected)} note="Collected on selected day" />
      <Metric icon={TrendingUp} label="OUTSTANDING" value={money(outstanding)} note="Across active invoices" />
    </div>
    <WeekStrip selectedDate={selectedDate} setSelectedDate={setSelectedDate} bookings={bookings} />
    <div className="split-content">
      <section className="surface-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">LIVE CAPACITY</span>
            <h3>The workshop floor</h3>
            <p>Select a bay to open the workshop floor.</p>
          </div>
          <button className="text-link" onClick={() => navigate('/workshop')}>View floor <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="bay-grid">
          {bays.map((bay, i) => {
            const work = active.find(b => String(b.bay?._id) === String(bay._id) && b.slot === '09:00');
            return <div className={cx('mini-bay', work && 'mini-bay-busy')} key={bay._id}>
              <button type="button" className="mini-bay-cover" onClick={() => navigate('/workshop')} aria-label={`View ${bay.name} on the workshop floor`} />
              <div className="mini-bay-top">
                <span>BAY {String(i + 1).padStart(2, '0')}</span>
                <span className="bay-led" />
              </div>
              <div className="bay-illustration">
                <CarFront size={47} strokeWidth={1.1} />
                <div className="bay-lines" />
              </div>
              <strong>
                {bay.name}
              </strong>
              <small>
                {work ? `${work.vehicle?.make || 'Vehicle'} · ${work.slot}` : 'Available at 09:00'}
              </small>
            </div>;
          })}
        </div>
        <div className="legend">
          <span>
            <i className="dot-busy" /> Occupied</span>
          <span>
            <i className="dot-free" /> Available</span>
          <small>For {labelDate(selectedDate)} · 09:00</small>
        </div>
      </section>
      <section className="surface-card arrivals-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">NEXT UP</span>
            <h3>Studio appointments</h3>
            <p>{labelDate(selectedDate)} · {active.length} active bookings</p>
          </div>
          <button className="text-link" onClick={() => navigate('/bookings')}>All bookings <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="arrival-list">
          {active.slice(0, 4).map(b => <div className="arrival" key={b._id}>
            <div className="arrival-photo">
              <Photo src={getPhoto(b.vehicle)} alt={b.vehicle?.make || 'Car'} />
            </div>
            <div className="arrival-meta">
              <strong>
                {b.vehicle?.make}{" "}
                {b.vehicle?.model}
              </strong>
              <small>{b.customer?.name} · {b.service?.name}</small>
            </div>
            <div className="arrival-end">
              <b>
                {b.slot}
              </b>
              <Pill status={b.status} />
            </div>
          </div>)}
          {!active.length && <Empty title="An open road ahead" detail="No bookings for this date. Add one to get started." icon={CalendarClock} />}
        </div>
      </section>
    </div>
    <div className="editorial-strip">
      <div>
        <span className="eyebrow">THE BAYFLOW STANDARD</span>
        <h3>Good work starts <em>with a clear plan.</em>
        </h3>
        <p>Keep the schedule, the team and the numbers in sync.</p>
      </div>
      <button type="button" className="editorial-strip-icon" onClick={() => navigate('/bookings')} aria-label="Open bookings">
        <ArrowUpRight size={29} />
      </button>
    </div>
  </>;
}
// Week Strip
export function WeekStrip({ selectedDate, setSelectedDate, bookings }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${selectedDate}T12:00:00`);
    d.setDate(d.getDate() - 3 + i);
    const date = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    return {
      date,
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      number: d.getDate(),
      count: bookings.filter(b => b.date === date && b.status !== 'Cancelled').length
    };
  });
  return <section className="week-ribbon" aria-label="Choose a booking date">
    <div className="week-title">
      <span className="eyebrow">THE WEEK IN BRIEF</span>
      <strong>Choose a day</strong>
    </div>
    <div className="week-days">
      {days.map(d => <button type="button" key={d.date} className={cx('week-day', d.date === selectedDate && 'active')} onClick={() => setSelectedDate(d.date)} aria-label={`${d.day} ${d.number}, ${d.count} bookings`} aria-pressed={d.date === selectedDate}>
        <span>
          {d.day}
        </span>
        <b>
          {d.number}
        </b>
        <small>
          {d.count}
          {d.count === 1 ? 'booking' : 'bookings'}
        </small>
      </button>)}
    </div>
  </section>;
}
