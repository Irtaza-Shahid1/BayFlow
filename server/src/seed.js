import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Customer, Vehicle, Bay, Service, Booking } from './models.js';
import { studioDate } from './rules.js';
if ((!process.env.MONGODB_URI || !/^mongodb(\+srv)?:\/\//.test(process.env.MONGODB_URI)) || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 10 || process.env.ADMIN_PASSWORD.includes('REPLACE_WITH')) {
  console.error('Configure MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in server/.env');
  process.exit(1);
}
await mongoose.connect(process.env.MONGODB_URI);
// Non-destructive seed: safe to run repeatedly; does not erase existing student work.
await User.updateOne({ email: process.env.ADMIN_EMAIL.toLowerCase() }, { $set: { passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: 'admin' } }, { upsert: true });
const customerData = [['Hassan Raza', '03001234567'], ['Ali Khan', '03009876543'], ['Sara Malik', '03112223344'], ['Usman Tariq', '03224445566']];
for (const [name, phone] of customerData)
  await Customer.updateOne({ phone }, { $setOnInsert: { name, phone } }, { upsert: true });
const customers = await Customer.find();
const byPhone = Object.fromEntries(customers.map(customer => [customer.phone, customer]));
const vehicleData = [
  ['LEA-2468', 'Porsche', '911 Carrera', 2022, '03001234567', 'sport'],
  ['ISB-2024', 'BMW', 'M4 Competition', 2023, '03009876543', 'sport'],
  ['LHR-8912', 'Mercedes', 'C-Class', 2021, '03112223344', 'sedan'],
  ['KHI-7788', 'Toyota', 'Fortuner', 2022, '03224445566', 'suv']
];
for (const [plate, make, model, year, phone, photoKey] of vehicleData)
  await Vehicle.updateOne({ plate }, { $setOnInsert: { plate, make, model, year, customer: byPhone[phone]._id, photoKey } }, { upsert: true });
for (const [code, name] of [['A1', 'The Wash Bay'], ['A2', 'The Detail Bay'], ['A3', 'The Finish Bay']])
  await Bay.updateOne({ code }, { $setOnInsert: { code, name, active: true } }, { upsert: true });
for (const [name, category, price, description] of [
  ['Essential Wash', 'Exterior', 1800, 'Hand wash, wheel clean and dry finish'],
  ['Interior Reset', 'Interior', 3200, 'Vacuum, upholstery and dashboard care'],
  ['Signature Detail', 'Full detail', 5500, 'Interior and exterior refresh'],
  ['Ceramic Gloss', 'Protection', 8500, 'Paint care and a lasting glossy finish']
])
  await Service.updateOne({ name }, { $setOnInsert: { name, category, price, description } }, { upsert: true });
const bays = await Bay.find();
const services = await Service.find();
const vehicles = await Vehicle.find();
const date = studioDate(new Date(Date.now() + 86400000));
const matches = [
  ['LEA-2468', 'A1', '09:00', 'Signature Detail', 'In service', 1500],
  ['ISB-2024', 'A2', '12:00', 'Ceramic Gloss', 'Booked', 0],
  ['LHR-8912', 'A3', '09:00', 'Interior Reset', 'Quality check', 3200],
  ['KHI-7788', 'A1', '15:00', 'Essential Wash', 'Ready', 0]
];
for (const [plate, code, slot, serviceName, status, paid] of matches) {
  const vehicle = vehicles.find(item => item.plate === plate);
  const bay = bays.find(item => item.code === code);
  const service = services.find(item => item.name === serviceName);
  if (!await Booking.exists({ date, vehicle: vehicle._id, slot })) {
    await Booking.create({
      vehicle: vehicle._id,
      customer: vehicle.customer,
      bay: bay._id,
      service: service._id,
      date,
      slot,
      status,
      total: service.price,
      paid,
      payments: paid ? [{ amount: paid, date: new Date() }] : []
    });
  }
}
console.log(`Seed ready. Admin: ${process.env.ADMIN_EMAIL} | Demo date: ${date} | 3 bays, 4 services`);
await mongoose.disconnect();
