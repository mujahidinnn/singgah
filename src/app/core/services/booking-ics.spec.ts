import { describe, expect, it } from 'vitest';
import { bookingIcs } from './booking-ics';
import { sampleBookings } from './booking-seed';
import { isoDate } from './booking-store.service';

describe('bookingIcs', () => {
  const [hotel, flight, car] = sampleBookings(isoDate);
  it('hotel = satu event sehari penuh checkIn..checkOut', () => {
    const s = bookingIcs(hotel, 'Hotel, A', 'u');
    expect(s.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(s).toContain(`DTSTART;VALUE=DATE:${hotel.date.replaceAll('-', '')}`);
    expect(s).toContain(`DTEND;VALUE=DATE:${hotel.detail!.stay!.checkOut.replaceAll('-', '')}`);
    expect(s).toContain('SUMMARY:Hotel\\, A');
  });
  it('pesawat = satu event per leg dengan jam', () => {
    const s = bookingIcs(flight, 'x', 'u');
    expect(s.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(s).toMatch(/DTSTART:\d{8}T071500/);
  });
  it('layanan lain = sehari penuh, CRLF', () => {
    const s = bookingIcs(car, 'x', 'u');
    expect(s).toContain('DTEND;VALUE=DATE:');
    expect(s.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });
});
