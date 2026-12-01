export const SLOTS = ['09:00', '12:00', '15:00'];
export const STATUSES = ['Booked', 'In service', 'Quality check', 'Ready', 'Completed', 'Cancelled'];
export const WORKFLOW = ['Booked', 'In service', 'Quality check', 'Ready', 'Completed'];
export function assertValid(condition, message) {
  if (!condition)
    throw Object.assign(new Error(message), { status: 400 });
}
export function cleanPhone(input) {
  return String(input ?? '').replace(/\s+/g, '').trim();
}
export function cleanPlate(input) {
  return String(input ?? '').trim().toUpperCase().replace(/\s+/g, '-');
}
export function validateCustomer({ name, phone }) {
  assertValid(typeof name === 'string' && name.trim().length >= 2, 'Customer name must have at least 2 characters');
  assertValid(/^\+?[0-9-]{10,16}$/.test(cleanPhone(phone)), 'Enter a valid phone number');
  return { name: name.trim(), phone: cleanPhone(phone) };
}
export function validateVehicle({ plate, make, model, year }) {
  const normalized = cleanPlate(plate);
  assertValid(/^[A-Z0-9-]{3,14}$/.test(normalized), 'Enter a valid vehicle registration');
  assertValid(String(make || '').trim().length >= 2, 'Vehicle make is required');
  assertValid(String(model || '').trim().length >= 1, 'Vehicle model is required');
  const yr = Number(year);
  assertValid(Number.isInteger(yr) && yr >= 1985 && yr <= new Date().getUTCFullYear() + 1, 'Enter a valid vehicle year');
  return { plate: normalized, make: String(make).trim(), model: String(model).trim(), year: yr };
}
export function validateDateSlot(date, slot, now = new Date()) {
  assertValid(/^\d{4}-\d{2}-\d{2}$/.test(String(date)), 'Choose a date');
  const parsed = new Date(`${date}T12:00:00Z`);
  assertValid(Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date, 'Choose a valid date');
  assertValid(date >= studioDate(now), 'Cannot book a past date');
  assertValid(SLOTS.includes(slot), 'Select 09:00, 12:00 or 15:00');
}
export function validatePrice(value) {
  const n = Number(value);
  assertValid(Number.isSafeInteger(n) && n >= 0 && n <= 1000000, 'Price must be a whole rupee amount between 0 and 1,000,000');
  return n;
}
export function validatePayment(amount, paid, total) {
  const n = Number(amount);
  assertValid(Number.isSafeInteger(n) && n > 0, 'Payment must be a positive whole rupee amount');
  assertValid(Number.isSafeInteger(paid) && Number.isSafeInteger(total) && paid >= 0 && paid <= total, 'Invalid invoice balance');
  assertValid(n <= total - paid, 'Payment exceeds remaining balance');
  return n;
}
export function outstanding(total, paid) {
  return Math.max(0, total - paid);
}
export function canMoveStatus(from, to) {
  if (from === 'Cancelled' || from === 'Completed')
    return false;
  if (to === 'Cancelled')
    return from === 'Booked';
  const index = WORKFLOW.indexOf(from);
  return index >= 0 && WORKFLOW[index + 1] === to;
}
export function effectiveBookings(bookings) {
  return bookings.filter(b => b.status !== 'Cancelled');
}
export function hasBayConflict(bookings, { bay, date, slot }) {
  return effectiveBookings(bookings).some(b => String(b.bay) === String(bay) && b.date === date && b.slot === slot);
}
export function hasVehicleConflict(bookings, { vehicle, date, slot }) {
  return effectiveBookings(bookings).some(b => String(b.vehicle) === String(vehicle) && b.date === date && b.slot === slot);
}
export function studioDate(input, timezone = process.env.BUSINESS_TIMEZONE || 'Asia/Karachi') {
  const stamp = new Date(input);
  if (Number.isNaN(stamp.getTime()))
    return '';
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(stamp);
  const out = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return `${out.year}-${out.month}-${out.day}`;
}
export function calculateDailyCollections(bookings, date, timezone = process.env.BUSINESS_TIMEZONE || 'Asia/Karachi') {
  return bookings.flatMap(b => b.payments || []).filter(p => {
    const value = String(p.date);
    return (value.length === 10 ? value : studioDate(p.date, timezone)) === date;
  }).reduce((sum, p) => sum + p.amount, 0);
}
export function initials(name) {
  return String(name || '').trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase()).join('');
}
