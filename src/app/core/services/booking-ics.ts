import { Booking } from '../models/booking.model';
import { addDays } from './booking-store.service';

const d = (iso: string) => iso.replaceAll('-', '');
const esc = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');

export function bookingIcs(b: Booking, title: string, url: string): string {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const desc = esc(`${b.code}\n${url}`);
  const ev = (i: number, summary: string, start: string, end: string, allDay: boolean) =>
    ['BEGIN:VEVENT', `UID:${b.code}-${i}@singgah.mujahidin.my.id`, `DTSTAMP:${stamp}`,
      allDay ? `DTSTART;VALUE=DATE:${start}` : `DTSTART:${start}`, allDay ? `DTEND;VALUE=DATE:${end}` : `DTEND:${end}`,
      `SUMMARY:${esc(summary)}`, `DESCRIPTION:${desc}`, 'END:VEVENT'];
  const t = (iso: string, hm: string) => `${d(iso)}T${hm.replace(':', '')}00`;
  const x = b.detail;
  const events = x?.flights?.length
    ? x.flights.flatMap((f, i) => ev(i, `${f.number} ${f.from} → ${f.to}`, t(f.date, f.departure), t(f.arrival < f.departure ? addDays(f.date, 1) : f.date, f.arrival), false))
    : ev(0, title, d(b.date), d(x?.stay?.checkOut ?? addDays(b.date, 1)), true);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Singgah//Booking//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
