import { LayoutDashboard, CalendarDays, Wrench, UsersRound, Sparkles, ReceiptText, ChartNoAxesCombined } from 'lucide-react';
// API address supplied by the frontend environment settings.
export const API = import.meta.env.DEV
  ? 'http://localhost:5050/api'
  : 'https://bayflow-q961.onrender.com/api';
// Unsplash editorial photographs. These show example cars, not customer vehicles.
const remotePhotos = {
  hero: 'https://images.unsplash.com/photo-1618849888004-61415f08a7ad?auto=format&fit=crop&w=1700&q=82',
  sport: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1050&q=82',
  sedan: 'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1050&q=82',
  suv: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1050&q=82',
  wash: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1050&q=82',
  interior: 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1050&q=82',
  garage: 'https://images.unsplash.com/photo-1618849888004-61415f08a7ad?auto=format&fit=crop&w=1100&q=80'
};
export const PHOTO = remotePhotos;
const TIMEZONE = import.meta.env.VITE_BUSINESS_TIMEZONE || 'Asia/Karachi';
export function dateAtStudio(input) {
  const value = new Date(input);
  if (Number.isNaN(value.getTime()))
    return '';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(value);
  const entries = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${entries.year}-${entries.month}-${entries.day}`;
}
const todayAtStudio = () => dateAtStudio(new Date());
const tomorrowAtStudio = () => dateAtStudio(new Date(Date.now() + 86400000));
export const today = todayAtStudio;
export const tomorrow = tomorrowAtStudio;
export const NAV = [
  ['Overview', LayoutDashboard],
  ['Bookings', CalendarDays],
  ['Workshop', Wrench],
  ['Customers', UsersRound],
  ['Services', Sparkles],
  ['Billing', ReceiptText],
  ['Reports', ChartNoAxesCombined]
];
export const SLOTS = ['09:00', '12:00', '15:00'];
export const STATUS = ['Booked', 'In service', 'Quality check', 'Ready', 'Completed'];
export const money = value => 'Rs. ' + Number(value || 0).toLocaleString('en-PK');
export function labelDate(value) {
  return value
    ? new Date(value + 'T12:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
    : '';
}
