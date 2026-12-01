import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User, Customer, Vehicle, Bay, Service, Booking, populateBooking } from './models.js';
import { SLOTS, validateCustomer, validateVehicle, validateDateSlot, validatePrice, canMoveStatus, calculateDailyCollections, studioDate } from './rules.js';
const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(s => s.trim()) }));
app.use(express.json({ limit: '100kb' }));
const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const handler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token)
      return fail(401, 'Please sign in');
    req.staff = jwt.verify(token, process.env.JWT_SECRET);
    next();
  }
  catch (e) {
    next(Object.assign(new Error('Sign in again'), { status: 401 }));
  }
};
app.get('/api/health', handler(async (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })));
app.post('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }), handler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!user || !await bcrypt.compare(String(req.body.password || ''), user.passwordHash))
    fail(401, 'Email or password is incorrect');
  res.json({ token: jwt.sign({ sub: String(user._id), email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' }), user: { email: user.email, role: user.role } });
}));
app.use('/api', auth);
app.get('/api/bootstrap', handler(async (req, res) => {
  const [customers, vehicles, bays, services, bookings] = await Promise.all([
    Customer.find().sort({ createdAt: -1 }).lean(),
    Vehicle.find().populate('customer', 'name').sort({ createdAt: -1 }).lean(),
    Bay.find().sort({ code: 1 }).lean(),
    Service.find().sort({ price: 1 }).lean(),
    Booking.find().populate(populateBooking).sort({ date: -1, slot: 1 }).lean()
  ]);
  res.json({ customers, vehicles, bays, services, bookings, slots: SLOTS, staff: { email: req.staff.email, role: req.staff.role } });
}));
app.post('/api/customers', handler(async (req, res) => {
  const data = validateCustomer(req.body);
  const customer = await Customer.create(data);
  res.status(201).json(customer);
}));
app.post('/api/vehicles', handler(async (req, res) => {
  const data = validateVehicle(req.body);
  const customer = await Customer.findById(req.body.customer);
  if (!customer)
    fail(400, 'Select an existing customer');
  const vehicle = await Vehicle.create({
    ...data,
    customer: customer._id,
    photoKey: ['sedan', 'sport', 'suv'].includes(req.body.photoKey) ? req.body.photoKey : 'sedan'
  });
  res.status(201).json(vehicle);
}));
app.post('/api/services', handler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 3)
    fail(400, 'Service name is required');
  const price = validatePrice(req.body.price);
  const item = await Service.create({ name, price, category: 'Custom', description: String(req.body.description || '').slice(0, 250) });
  res.status(201).json(item);
}));
app.post('/api/bays', handler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  if (!/^[A-Z0-9-]{2,8}$/.test(code))
    fail(400, 'Bay code must be 2–8 letters/numbers');
  const bay = await Bay.create({ code, name: String(req.body.name || code).slice(0, 60) });
  res.status(201).json(bay);
}));
app.post('/api/bookings', handler(async (req, res) => {
  const { customer, vehicle, bay, service, date, slot } = req.body;
  validateDateSlot(date, slot);
  const [c, v, b, s] = await Promise.all([Customer.findById(customer), Vehicle.findById(vehicle), Bay.findById(bay), Service.findById(service)]);
  if (!c || !v || !b || !s || !b.active)
    fail(400, 'Choose valid customer, vehicle, bay and service');
  if (String(v.customer) !== String(c._id))
    fail(400, 'Selected vehicle does not belong to this customer');
  const exists = await Booking.findOne({ date, slot, activeSlot: true, $or: [{ bay: b._id }, { vehicle: v._id }] });
  if (exists)
    fail(409, 'That bay or vehicle is already booked for this time');
  const booking = await Booking.create({
    customer: c._id,
    vehicle: v._id,
    bay: b._id,
    service: s._id,
    date,
    slot,
    total: s.price,
    notes: String(req.body.notes || '').slice(0, 400)
  });
  res.status(201).json(await Booking.findById(booking._id).populate(populateBooking));
}));
app.patch('/api/bookings/:id/status', handler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking)
    fail(404, 'Booking not found');
  const next = String(req.body.status || '');
  if (!canMoveStatus(booking.status, next))
    fail(400, 'Invalid job status transition');
  if (next === 'Cancelled' && booking.paid > 0)
    fail(400, 'A paid booking cannot be cancelled without a refund workflow');
  booking.status = next;
  if (next === 'Cancelled')
    booking.activeSlot = false;
  await booking.save();
  res.json(await Booking.findById(booking._id).populate(populateBooking));
}));
app.post('/api/bookings/:id/payments', handler(async (req, res) => {
  const amount = Number(req.body.amount);
  if (!Number.isSafeInteger(amount) || amount <= 0)
    fail(400, 'Payment must be a positive whole rupee amount');
  const booking = await Booking.findOneAndUpdate({ _id: req.params.id, status: { $ne: 'Cancelled' }, $expr: { $lte: [{ $add: ['$paid', amount] }, '$total'] } }, { $inc: { paid: amount }, $push: { payments: { amount, date: new Date() } } }, { new: true, runValidators: true }).populate(populateBooking);
  if (!booking)
    fail(400, 'Payment exceeds balance, booking is cancelled, or ID is invalid');
  res.json(booking);
}));
app.get('/api/reports/summary', handler(async (req, res) => {
  const date = typeof req.query.date === 'string' ? req.query.date : studioDate(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
    fail(400, 'Invalid report date');
  const bookings = await Booking.find().lean();
  const booked = bookings.filter(b => b.date === date && b.status !== 'Cancelled');
  const collections = calculateDailyCollections(bookings, date);
  res.json({
    date,
    activeJobs: booked.length,
    completed: booked.filter(b => b.status === 'Completed').length,
    revenueBooked: booked.reduce((x, b) => x + b.total, 0),
    paymentsCollected: collections,
    outstanding: bookings.filter(b => b.status !== 'Cancelled').reduce((x, b) => x + b.total - b.paid, 0),
    serviceCounts: await Booking.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: '$service', count: { $sum: 1 } } }])
  });
}));
app.use((err, req, res, next) => {
  const status = err.code === 11000 ? 409 : (err.status || (err.name === 'CastError' ? 400 : 500));
  const message = err.code === 11000 ? 'That record already exists or the booking slot is taken' : status === 500 ? 'Unexpected server error' : err.message;
  if (status === 500)
    console.error(err);
  res.status(status).json({ error: message });
});
const PORT = Number(process.env.PORT || 5050);
if ((!process.env.MONGODB_URI || !/^mongodb(\+srv)?:\/\//.test(process.env.MONGODB_URI)) || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.includes('REPLACE_WITH')) {
  console.error('Configure MONGODB_URI and a 32+ character JWT_SECRET in server/.env');
  process.exit(1);
}
try {
  await mongoose.connect(process.env.MONGODB_URI);
  await Booking.init();
  app.listen(PORT, () => console.log(`BayFlow API http://localhost:${PORT} | MongoDB connected`));
}
catch (err) {
  console.error('Database connection failed:', err.message);
  process.exit(1);
}
