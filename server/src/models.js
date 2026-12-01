import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const opts = { timestamps: true };
export const User = model('User', new Schema({
  email: { type: String, required: true, lowercase: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'staff' }
}, opts));
export const Customer = model('Customer', new Schema({ name: { type: String, required: true }, phone: { type: String, required: true, unique: true }, email: String }, opts));
export const Vehicle = model('Vehicle', new Schema({
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  plate: { type: String, unique: true, required: true },
  make: String,
  model: String,
  year: Number,
  photoKey: { type: String, default: 'sedan' }
}, opts));
export const Bay = model('Bay', new Schema({
  code: { type: String, required: true, unique: true },
  name: String,
  type: { type: String, default: 'Detailing' },
  active: { type: Boolean, default: true }
}, opts));
export const Service = model('Service', new Schema({
  name: { type: String, unique: true, required: true },
  category: String,
  description: String,
  price: { type: Number, required: true },
  featured: { type: Boolean, default: false }
}, opts));
const BookingSchema = new Schema({
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  bay: { type: Schema.Types.ObjectId, ref: 'Bay', required: true },
  service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
  date: { type: String, required: true },
  slot: { type: String, required: true },
  status: { type: String, default: 'Booked' },
  activeSlot: { type: Boolean, default: true },
  total: { type: Number, required: true },
  paid: { type: Number, default: 0 },
  payments: [{ amount: Number, date: { type: Date, default: Date.now } }],
  notes: { type: String, default: '' }
}, opts);
// Atomic uniqueness under concurrent requests, while cancelled bookings free the slot.
BookingSchema.index({ bay: 1, date: 1, slot: 1 }, { unique: true, partialFilterExpression: { activeSlot: true } });
BookingSchema.index({ vehicle: 1, date: 1, slot: 1 }, { unique: true, partialFilterExpression: { activeSlot: true } });
export const Booking = model('Booking', BookingSchema);
export const populateBooking = [
  { path: 'customer', select: 'name phone' },
  { path: 'vehicle', select: 'plate make model year photoKey' },
  { path: 'bay', select: 'name code type' },
  { path: 'service', select: 'name category price' }
];
