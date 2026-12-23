import { TestBed } from '@angular/core/testing';
import { BookingStore, isoDate, lowestPrice, refundFor } from './booking-store.service';

describe('BookingStore', () => {
  beforeEach(() => localStorage.clear());

  it('filters and sorts hotels', () => {
    const store = TestBed.inject(BookingStore);
    store.sortHotels('price');
    const prices = store.hotelResults().map((h) => lowestPrice(h));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    store.updateFilters({ stars: [5] });
    expect(store.hotelResults().map((h) => h.stars)).toEqual([5]);
    store.updateFilters({ name: 'nothing' });
    expect(store.hotelResults()).toEqual([]);
  });

  it('applies promo then VAT on nights x rooms', () => {
    const store = TestBed.inject(BookingStore);
    const hotel = store.hotelResults()[0];
    store.select({ kind: 'hotel', hotel, room: hotel.rooms[0], rate: { ...hotel.rooms[0].rates[0], price: 100 } });
    expect(store.applyPromo('toString')).toBe(false);
    expect(store.applyPromo(' singgah10 ')).toBe(true);
    expect(store.priceSummary()).toEqual({ units: 3, unitPrice: 100, subtotal: 300, discount: 30, taxes: 29.7, total: 299.7 });
  });

  it('prices every leg of an itinerary once per passenger', () => {
    const store = TestBed.inject(BookingStore);
    store.flightSearch.update((s) => ({ ...s, passengers: 2 }));
    const itinerary = store.flightResults()[0];
    expect(itinerary.segments.map((s) => s.from + s.to)).toEqual(['CGKDPS', 'DPSCGK']);
    expect(itinerary.price).toBe(itinerary.segments[0].price + itinerary.segments[1].price);
    store.select({ kind: 'flight', itinerary });
    expect(store.priceSummary()!.subtotal).toBe(itinerary.price * 2);
    store.updateFlightFilters({ directOnly: true });
    expect(store.flightResults().every((i) => i.segments.every((s) => !s.stops.length))).toBe(true);
  });

  it('prices hotels by the cheapest rate that matches the filters', () => {
    const store = TestBed.inject(BookingStore);
    const hotel = store.hotelResults()[0];
    expect(lowestPrice(hotel, { ...store.filters(), meals: ['breakfast'] })).toBeGreaterThan(lowestPrice(hotel));
  });

  it('cancels an upcoming booking once, refunding only free-cancellation rates', () => {
    const store = TestBed.inject(BookingStore);
    const b = store.bookings()[0];
    expect(store.cancel(b.code, { code: 'price' })).toBe(b.total);
    expect(store.bookings()[0].cancelledAt).toBeTruthy();
    expect(store.bookings()[0].cancelReason).toEqual({ code: 'price' });
    expect(store.cancel(b.code)).toBeNull();
    expect(refundFor({ ...b, detail: { ...b.detail!, stay: { ...b.detail!.stay!, freeCancellation: false } } })).toBe(0);
  });

  it('reschedules once: shifts all dates, free on flexible rate, 10% fee otherwise', () => {
    const store = TestBed.inject(BookingStore);
    const [hotel, flight] = store.bookings();
    const to = isoDate(60);
    expect(store.reschedule(hotel.code, hotel.date)).toBeNull();
    expect(store.reschedule(hotel.code, to)).toBe(0);
    const h = store.bookings()[0];
    expect(h.date).toBe(to);
    expect(h.rescheduledFrom).toBe(hotel.date);
    expect(h.detail!.stay!.checkOut > h.detail!.stay!.checkIn).toBe(true);
    expect(store.reschedule(hotel.code, isoDate(70))).toBeNull();
    const f = store.bookings()[1];
    store.bookings.update((l) => l.map((x) => (x.code === flight.code ? { ...x, detail: { ...x.detail!, flights: x.detail!.flights!.map((l2) => ({ ...l2, refundable: false })) } } : x)));
    expect(store.reschedule(f.code, isoDate(61))).toBe(Math.round(f.total * 0.1));
    expect(store.bookings()[1].detail!.flights!.map((l2) => l2.date)).toEqual([isoDate(61), isoDate(64)]);
  });

  it('confirms every service kind with usable details', () => {
    const store = TestBed.inject(BookingStore);
    const guest = { title: 'Mr', firstName: 'A', lastName: 'B', email: 'a@b.co', phoneCode: '+62', phone: '8123', requests: [] } as const;
    for (const service of ['car', 'train', 'taxi', 'tour', 'guide'] as const) {
      store.select({ kind: 'service', service, title: { en: 't', ar: 't' }, detail: { en: 'a · b', ar: 'a · b' }, date: '2099-01-01', units: 2, unitPrice: 100 });
      const b = store.confirm({ ...guest, requests: [] }, 'card')!;
      expect(b.kind).toBe(service);
      expect(b.detail?.service?.info?.length).toBeGreaterThan(0);
      expect(b.detail?.price.total).toBe(b.total);
    }
  });

  it('checks in online once per leg and rejects a wrong seat count', () => {
    const store = TestBed.inject(BookingStore);
    const code = 'SGDEMO02';
    expect(store.checkIn(code, 0, ['30A'])).toBe(false);
    expect(store.checkIn(code, 0, ['30A', '30B'])).toBe(true);
    const f = store.bookings().find((b) => b.code === code)!.detail!.flights!;
    expect(f[0].checkedIn).toBe(true);
    expect(f[0].seats).toEqual(['30A', '30B']);
    expect(f[1].checkedIn).toBeUndefined();
  });

  it('reviews only completed bookings, once', () => {
    const store = TestBed.inject(BookingStore);
    expect(store.review('SGDEMO01', 5, 'x')).toBe(false);
    expect(store.review('SGDEMO08', 0, '')).toBe(false);
    expect(store.review('SGDEMO08', 5, ' bagus ')).toBe(true);
    expect(store.bookings().find((b) => b.code === 'SGDEMO08')!.review).toMatchObject({ rating: 5, text: 'bagus' });
    expect(store.review('SGDEMO08', 4, '')).toBe(false);
  });

  it('earns points from completed trips and redeems them up to the cap', () => {
    const store = TestBed.inject(BookingStore);
    const earned = store.bookings().filter((b) => b.date < isoDate() && !b.cancelledAt).reduce((n, b) => n + Math.floor(b.total), 0);
    expect(store.pointsBalance()).toBe(earned);
    expect(earned).toBeGreaterThan(0);
    store.select({ kind: 'service', service: 'tour', title: { en: 't', ar: 't' }, detail: { en: 'a', ar: 'a' }, date: '2099-01-01', units: 1, unitPrice: 100 });
    const plain = store.priceSummary()!;
    store.usePoints.set(true);
    const p = store.priceSummary()!;
    expect(p.pointsDiscount).toBeCloseTo(plain.subtotal * 0.3, 1);
    expect(p.total).toBeLessThan(plain.total);
    const guest = { title: 'Mr', firstName: 'A', lastName: 'B', email: 'a@b.co', phoneCode: '+62', phone: '8123', requests: [] } as const;
    const b = store.confirm({ ...guest, requests: [] }, 'card')!;
    expect(b.pointsUsed).toBe(p.points);
    expect(store.pointsBalance()).toBe(earned - p.points!);
    expect(store.usePoints()).toBe(false);
  });

  it('seeds one sample booking per kind', () => {
    const kinds = TestBed.inject(BookingStore).bookings().map((b) => b.kind);
    expect(new Set(kinds)).toEqual(new Set(['hotel', 'flight', 'car', 'train', 'taxi', 'tour', 'guide']));
  });
});
