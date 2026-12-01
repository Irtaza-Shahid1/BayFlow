import React, { useState } from 'react';
import { CarFront } from 'lucide-react';
import { Field, FormActions, Modal, cx } from './StudioUI.jsx';
import { SLOTS, money, today, tomorrow } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
// Booking Modal
export function BookingModal({ onClose, defaults = {} }) {
  const { data, mutate, selectedDate } = useData();
  const [form, setForm] = useState({
    customer: '',
    vehicle: '',
    bay: defaults.bay || '',
    service: defaults.service || '',
    date: (defaults.date || selectedDate) < today() ? today() : (defaults.date || selectedDate),
    slot: defaults.slot || '09:00',
    notes: ''
  });
  const [busy, setBusy] = useState(false);
  function set(key, value) {
    setForm(previous => {
      const next = { ...previous, [key]: value };
      if (key === 'customer')
        next.vehicle = '';
      // Changing any booking constraint makes the previous bay choice stale.
      if (['date', 'slot'].includes(key))
        next.bay = '';
      return next;
    });
  }
  const vehicles = (data?.vehicles || []).filter(v => String(v.customer?._id || v.customer) === String(form.customer));
  const occupied = (data?.bookings || []).filter(booking => booking.date === form.date && booking.slot === form.slot && booking.status !== 'Cancelled');
  const bayBusy = occupied.some(booking => String(booking.bay?._id || booking.bay) === String(form.bay) && Boolean(form.bay));
  const vehicleBusy = occupied.some(booking => String(booking.vehicle?._id || booking.vehicle) === String(form.vehicle) && Boolean(form.vehicle));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const ok = await mutate('/bookings', form, 'POST', 'New booking confirmed');
    setBusy(false);
    if (ok)
      onClose();
  }
  return <Modal title="New studio booking" subtitle="Select a client, service and available bay. Three easy steps." onClose={onClose} wide>
    <form className="form-grid" onSubmit={submit}>
      <div className="form-two">
        <Field label="Customer">
          <select required value={form.customer} onChange={e => set('customer', e.target.value)}>
            <option value="">Select customer</option>
            {data.customers.map(x => <option value={x._id} key={x._id}>
              {x.name}
            </option>)}
          </select>
        </Field>
        <Field label="Vehicle">
          <select required value={form.vehicle} onChange={e => set('vehicle', e.target.value)}>
            <option value="">Select vehicle</option>
            {vehicles.map(x => <option value={x._id} key={x._id}>{x.make} {x.model} · {x.plate}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Service package">
        <div className="selectable-services">
          {data.services.map(s => <button type="button" key={s._id} className={cx('selectable-service', form.service === s._id && 'is-selected')} onClick={() => set('service', s._id)}>
            <span>
              {s.name}
              <small>
                {s.description}
              </small>
            </span>
            <strong>
              {money(s.price)}
            </strong>
          </button>)}
        </div>
      </Field>
      <div className="form-two">
        <Field label="Appointment date">
          <input type="date" required min={today()} value={form.date} onChange={e => set('date', e.target.value)} />
        </Field>
        <Field label="Time window">
          <select required value={form.slot} onChange={e => set('slot', e.target.value)}>
            {SLOTS.map(s => <option key={s} value={s}>{s} - {`${Number(s.slice(0, 2)) + 3}:00`}</option>)}
          </select>
        </Field>
      </div>
      {vehicleBusy && <p className="form-warning" role="alert">This vehicle already has an appointment in that time window. Choose a different date or time.</p>}
      <Field label="Select an available workshop bay">
        <div className="bay-picks">
          {data.bays.map(b => {
            const conflict = vehicleBusy || occupied.some(x => String(x.bay?._id || x.bay) === String(b._id));
            return <button key={b._id} type="button" disabled={conflict || !b.active} onClick={() => set('bay', b._id)} className={cx('bay-pick', form.bay === b._id && 'is-selected')}>
              <CarFront size={25} />
              <strong>
                {b.name}
              </strong>
              <small>
                {conflict ? 'Unavailable' : 'Available'}
              </small>
            </button>;
          })}
        </div>
      </Field>
      <Field label="Notes (optional)">
        <input maxLength={400} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Vehicle condition, customer request…" />
      </Field>
      <div className="booking-total">
        <span>ESTIMATED INVOICE</span>
        <strong>
          {money(data.services.find(s => s._id === form.service)?.price || 0)}
        </strong>
      </div>
      {!data.customers.length && <p className="form-warning">Add a customer on the Customers page before booking.</p>}
      {!vehicles.length && form.customer && <p className="form-warning">Register a vehicle for this customer before booking.</p>}
      <FormActions busy={busy} disabled={!form.service || !form.bay || !form.vehicle || !form.customer || vehicleBusy || bayBusy} onClose={onClose} label="Confirm booking" />
    </form>
  </Modal>;
}
// Customer Modal
export function CustomerModal({ onClose }) {
  const { mutate } = useData();
  const [name, setName] = useState(''), [phone, setPhone] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const ok = await mutate('/customers', { name, phone }, 'POST', 'Customer saved');
    setBusy(false);
    if (ok)
      onClose();
  }
  return <Modal title="Add a customer" subtitle="A name and valid phone number are all you need." onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      <Field label="Full name">
        <input required minLength={2} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ahmed Raza" />
      </Field>
      <Field label="Phone number">
        <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="03001234567" />
      </Field>
      <FormActions busy={busy} onClose={onClose} label="Save customer" />
    </form>
  </Modal>;
}
// Vehicle Modal
export function VehicleModal({ onClose }) {
  const { data, mutate } = useData();
  const [form, setForm] = useState({ customer: '', plate: '', make: '', model: '', year: '2022', photoKey: 'sedan' }), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const ok = await mutate('/vehicles', form, 'POST', 'Vehicle registered');
    setBusy(false);
    if (ok)
      onClose();
  }
  return <Modal title="Register a vehicle" subtitle="Link a car to the right customer." onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      <Field label="Customer">
        <select required value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })}>
          <option value="">Select customer</option>
          {data.customers.map(x => <option key={x._id} value={x._id}>
            {x.name}
          </option>)}
        </select>
      </Field>
      <div className="form-two">
        <Field label="Registration plate">
          <input required placeholder="LEA-2468" value={form.plate} onChange={e => setForm({ ...form, plate: e.target.value })} />
        </Field>
        <Field label="Year">
          <input type="number" min="1985" max={new Date().getFullYear() + 1} required value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
        </Field>
      </div>
      <div className="form-two">
        <Field label="Make">
          <input required placeholder="Toyota" value={form.make} onChange={e => setForm({ ...form, make: e.target.value })} />
        </Field>
        <Field label="Model">
          <input required placeholder="Corolla" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} />
        </Field>
      </div>
      <Field label="Photo style">
        <select value={form.photoKey} onChange={e => setForm({ ...form, photoKey: e.target.value })}>
          <option value="sedan">Sedan</option>
          <option value="sport">Sports car</option>
          <option value="suv">SUV</option>
        </select>
      </Field>
      <FormActions busy={busy} onClose={onClose} label="Register vehicle" />
    </form>
  </Modal>;
}
// Bay Modal
export function BayModal({ onClose }) {
  const { mutate } = useData();
  const [code, setCode] = useState(''), [name, setName] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const ok = await mutate('/bays', { code, name }, 'POST', 'Bay added');
    setBusy(false);
    if (ok)
      onClose();
  }
  return <Modal title="Add workshop bay" subtitle="Create a named bay with a unique short code." onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      <Field label="Bay code">
        <input required minLength={2} maxLength={8} value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. A4" />
      </Field>
      <Field label="Display name">
        <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Polishing bay" />
      </Field>
      <FormActions busy={busy} onClose={onClose} label="Create bay" />
    </form>
  </Modal>;
}
// Service Modal
export function ServiceModal({ onClose }) {
  const { mutate } = useData();
  const [name, setName] = useState(''), [description, setDescription] = useState(''), [price, setPrice] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const ok = await mutate('/services', { name, description, price: Number(price) }, 'POST', 'Service added');
    setBusy(false);
    if (ok)
      onClose();
  }
  return <Modal title="Create service package" subtitle="Add a price and description for your next package." onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      <Field label="Package name">
        <input minLength={3} required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Leather Care" />
      </Field>
      <Field label="Description">
        <input maxLength={250} value={description} onChange={e => setDescription(e.target.value)} placeholder="What's included?" />
      </Field>
      <Field label="Price in PKR">
        <input required type="number" min="0" step="1" value={price} onChange={e => setPrice(e.target.value)} />
      </Field>
      <FormActions busy={busy} onClose={onClose} label="Create package" />
    </form>
  </Modal>;
}
