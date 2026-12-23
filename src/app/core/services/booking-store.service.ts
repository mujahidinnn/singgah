import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  Booking, FlightFilters, FlightSearch, FlightSort, Guest, HotelFilters, HotelSearch, HotelSort, Itinerary, PaymentMethod, PriceSummary, Selection, SelectionInput, User,
} from '../models/booking.model';
import { Hotel, RateOption } from '../models/hotel.model';
import { MockDataService } from './mock-data.service';
import { legExtras, roomNosFor, sampleBookings, serviceInfo } from './booking-seed';
import { load, save } from './storage';

function withSamples(saved: Booking[]): Booking[] {
  const old = new Map(saved.map((b) => [b.code, b]));
  const kept = (o?: Booking) => !!o && (!!o.rescheduledFrom || !!o.review || !!o.detail?.flights?.some((f) => f.checkedIn));
  const demo = sampleBookings(isoDate).map((s) => { const o = old.get(s.code); return o && kept(o) ? o : o?.cancelledAt ? { ...s, cancelledAt: o.cancelledAt, refund: o.refund, cancelReason: o.cancelReason } : s; });
  return [...saved.filter((b) => !b.code.startsWith('SGDEMO')), ...demo];
}

export function refundFor(b: Booking, today = isoDate()): number {
  const d = b.detail;
  const free = d?.stay ? d.stay.freeCancellation : d?.flights ? d.flights.every((f) => f.refundable) : b.date >= isoDate(1);
  return free && b.date >= today ? b.total : 0;
}

export const PROMOS: Record<string, number> = { SINGGAH10: 0.1, SAVE15: 0.15, FLY12: 0.12, BALI20: 0.2, WEEKEND8: 0.08, FAMILY10: 0.1 };
export const VAT = 0.11;
export const POINT_VALUE = 0.05;
export const POINT_CAP = 0.3;
export const earnedPoints = (b: Booking, today = isoDate()) => (!b.cancelledAt && b.date < today ? Math.floor(b.total) : 0);
export const PRICE_RANGE = { min: 0, max: 1500 };

export const DEFAULT_FILTERS: HotelFilters = {
  name: '', minPrice: PRICE_RANGE.min, maxPrice: PRICE_RANGE.max, stars: [], types: [], meals: [], freeCancellation: false, minRating: 0,
};

export const DEFAULT_FLIGHT_FILTERS: FlightFilters = { directOnly: false, refundableOnly: false, airlines: [] };

export function isoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10);
}

function restore<T>(key: string, date: (value: T) => string | undefined, fallback: T): T {
  const saved = load<T | null>(key, null);
  return saved && (date(saved) ?? '') >= isoDate() ? saved : fallback;
}

export const matchingRates = (hotel: Hotel, f: HotelFilters = DEFAULT_FILTERS): RateOption[] =>
  hotel.rooms.flatMap((r) => r.rates).filter((r) => (!f.meals.length || f.meals.includes(r.meal)) && (!f.freeCancellation || r.freeCancellation));

export const nightsBetween = ({ checkIn, checkOut }: { checkIn: string; checkOut: string }) =>
  Math.max(1, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000) || 1);

const sameText = (text: string) => ({ en: text, ar: text });

export const lowestPrice = (hotel: Hotel, f?: HotelFilters) => Math.min(...matchingRates(hotel, f).map((r) => r.price));

@Injectable({ providedIn: 'root' })
export class BookingStore {
  private readonly data = inject(MockDataService);
  private timer?: ReturnType<typeof setTimeout>;

  readonly hotelSearch = signal<HotelSearch>(restore<HotelSearch>('hotelSearch', (s) => s.checkIn, { city: 'bali', checkIn: isoDate(7), checkOut: isoDate(10), rooms: [{ adults: 2, childAges: [] }] }));
  readonly flightSearch = signal<FlightSearch>(restore<FlightSearch>('flightSearch', (s) => s.legs[0]?.date, {
    tripType: 'round-trip', legs: [{ from: 'CGK', to: 'DPS', date: isoDate(7) }], returnDate: isoDate(12), passengers: 1, cabin: 'economy',
  }));
  readonly filters = signal<HotelFilters>(DEFAULT_FILTERS);
  readonly hotelSort = signal<HotelSort>('recommended');
  readonly flightSort = signal<FlightSort>('recommended');
  readonly flightFilters = signal<FlightFilters>(DEFAULT_FLIGHT_FILTERS);
  readonly loading = signal(false);
  readonly selection = signal<Selection | null>(load<Selection | null>('sg.selection', null));
  readonly promoCode = signal('');
  readonly user = signal((() => { const u = load<User | null>('user', null); return u?.phone ? u : null; })());
  readonly bookings = signal(withSamples(load<Booking[]>('sg.bookings', [])));
  readonly compare = signal<string[]>([]);
  readonly wishlist = signal(load<string[]>('wishlist', []));
  readonly recent = signal(load<string[]>('recent', []));

  readonly nights = computed(() => nightsBetween(this.hotelSearch()));
  readonly guestCount = computed(() => this.hotelSearch().rooms.reduce((n, r) => n + r.adults + r.childAges.length, 0));

  readonly hotelResults = computed(() => {
    const f = this.filters();
    const name = f.name.trim().toLowerCase();
    const list = this.data.hotels.filter((h) => {
      if (!matchingRates(h, f).length) return false;
      const price = lowestPrice(h, f);
      return (
        h.city === this.hotelSearch().city &&
        (!name || h.name.en.toLowerCase().includes(name) || h.name.ar.includes(name)) &&
        price >= f.minPrice &&
        (f.maxPrice >= PRICE_RANGE.max || price <= f.maxPrice) &&
        (!f.stars.length || f.stars.includes(h.stars)) &&
        (!f.types.length || f.types.includes(h.type)) &&
        h.rating >= f.minRating
      );
    });
    const by: Record<HotelSort, (a: Hotel, b: Hotel) => number> = {
      recommended: (a, b) => Number(b.topPick) - Number(a.topPick) || b.rating - a.rating,
      price: (a, b) => lowestPrice(a, f) - lowestPrice(b, f),
      rating: (a, b) => b.rating - a.rating,
      distance: (a, b) => a.distanceFromCenterKm - b.distanceFromCenterKm,
    };
    return list.sort(by[this.hotelSort()]);
  });

  readonly itineraries = computed<Itinerary[]>(() => {
    const { legs, cabin, tripType, returnDate } = this.flightSearch();
    const first = legs[0];
    const routes =
      tripType === 'multi-city' ? legs
      : tripType === 'round-trip' ? [first, { from: first.to, to: first.from, date: returnDate }]
      : [first];
    const options = routes.map((leg) => this.data.flightsFor(leg.from, leg.to, cabin).map((f) => ({ ...f, date: leg.date })));
    return options[0].flatMap((outbound) => {
      const segments = options.map((list) => list.find((f) => f.airline.code === outbound.airline.code));
      if (segments.some((x) => !x)) return [];
      const all = segments as Itinerary['segments'];
      return [{ id: all.map((x) => x.id).join('_'), segments: all, price: all.reduce((n, x) => n + x.price, 0) }];
    });
  });

  readonly flightResults = computed(() => {
    const f = this.flightFilters();
    const stops = (i: Itinerary) => i.segments.reduce((n, x) => n + x.stops.length, 0);
    const duration = (i: Itinerary) => i.segments.reduce((n, x) => n + x.durationMin, 0);
    const by: Record<FlightSort, (a: Itinerary, b: Itinerary) => number> = {
      recommended: (a, b) => stops(a) - stops(b) || a.price - b.price,
      price: (a, b) => a.price - b.price,
      duration: (a, b) => duration(a) - duration(b),
      departure: (a, b) => a.segments[0].departure.localeCompare(b.segments[0].departure),
    };
    return this.itineraries()
      .filter((i) =>
        (!f.directOnly || !stops(i)) &&
        (!f.refundableOnly || i.segments.every((x) => x.refundable)) &&
        (!f.airlines.length || f.airlines.includes(i.segments[0].airline.code)))
      .sort(by[this.flightSort()]);
  });

  readonly usePoints = signal(false);
  readonly pointsBalance = computed(() => {
    const list = this.bookings();
    return list.reduce((n, b) => n + earnedPoints(b), 0) - list.reduce((n, b) => n + (b.cancelledAt ? 0 : b.pointsUsed ?? 0), 0);
  });
  readonly pointsPending = computed(() => this.bookings().reduce((n, b) => n + (!b.cancelledAt && b.date >= isoDate() ? Math.floor(b.total) : 0), 0));

  readonly discountRate = computed(() => PROMOS[this.promoCode()] ?? 0);

  readonly priceSummary = computed<PriceSummary | null>(() => {
    const s = this.selection();
    if (!s) return null;
    const unitPrice = s.kind === 'hotel' ? s.rate.price : s.kind === 'flight' ? s.itinerary.price : s.unitPrice;
    const units = s.kind === 'hotel' ? nightsBetween(s.stay) * s.stay.rooms.length : s.kind === 'flight' ? s.passengers : s.units;
    const subtotal = unitPrice * units;
    const discount = Math.round(subtotal * this.discountRate() * 100) / 100;
    const base = subtotal - discount;
    const points = this.usePoints() ? Math.min(this.pointsBalance(), Math.floor((base * POINT_CAP) / POINT_VALUE)) : 0;
    const pointsDiscount = Math.round(points * POINT_VALUE * 100) / 100;
    const taxes = Math.round((base - pointsDiscount) * VAT * 100) / 100;
    return { units, unitPrice, subtotal, discount, taxes, total: base - pointsDiscount + taxes, ...(points && { points, pointsDiscount }) };
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    effect(() => save('hotelSearch', this.hotelSearch()));
    effect(() => save('flightSearch', this.flightSearch()));
  }

  updateFilters(patch: Partial<HotelFilters>): void {
    this.filters.update((f) => ({ ...f, ...patch }));
    this.refresh();
  }

  resetFilters(): void {
    this.updateFilters(DEFAULT_FILTERS);
  }

  updateFlightFilters(patch: Partial<FlightFilters>): void {
    this.flightFilters.update((f) => ({ ...f, ...patch }));
    this.refresh();
  }

  sortHotels(sort: HotelSort): void {
    this.hotelSort.set(sort);
    this.refresh();
  }

  sortFlights(sort: FlightSort): void {
    this.flightSort.set(sort);
    this.refresh();
  }

  select(input: SelectionInput): void {
    const selection: Selection =
      input.kind === 'hotel' ? { ...input, stay: this.hotelSearch() }
      : input.kind === 'flight' ? { ...input, passengers: this.flightSearch().passengers }
      : input;
    this.selection.set(selection);
    save('sg.selection', selection);
    this.promoCode.set('');
  }

  applyPromo(code: string): boolean {
    const key = code.trim().toUpperCase();
    const valid = Object.hasOwn(PROMOS, key);
    this.promoCode.set(valid ? key : '');
    return valid;
  }

  toggleWishlist(hotelId: string): void {
    this.wishlist.update((list) => (list.includes(hotelId) ? list.filter((id) => id !== hotelId) : [...list, hotelId]));
    save('wishlist', this.wishlist());
  }

  toggleCompare(hotelId: string): void {
    this.compare.update((list) => (list.includes(hotelId) ? list.filter((id) => id !== hotelId) : list.length < 3 ? [...list, hotelId] : list));
  }

  clearWishlist(): void {
    this.wishlist.set([]);
    save('wishlist', []);
  }

  viewed(slug: string): void {
    this.recent.update((list) => [slug, ...list.filter((s) => s !== slug)].slice(0, 8));
    save('recent', this.recent());
  }

  clearRecent(): void {
    this.recent.set([]);
    save('recent', []);
  }

  setUser(user: User | null): void {
    this.user.set(user);
    save('user', user);
  }

  confirm(guest: Guest, method: PaymentMethod): Booking | null {
    const s = this.selection();
    const price = this.priceSummary();
    if (!s || !price) return null;
    const code = 'SG' + Date.now().toString(36).toUpperCase();
    const booking: Booking = {
      code,
      kind: s.kind === 'service' ? s.service : s.kind,
      createdAt: new Date().toISOString(),
      title: s.kind === 'hotel' ? s.hotel.name : s.kind === 'service' ? s.title : sameText(s.itinerary.segments.map((x) => `${x.from} → ${x.to}`).join(', ')),
      date: s.kind === 'hotel' ? s.stay.checkIn : s.kind === 'service' ? s.date : s.itinerary.segments[0].date,
      guest, method, total: price.total, ...(price.points && { pointsUsed: price.points }),
      detail: {
        price, promo: this.promoCode(),
        ...(s.kind === 'hotel' && { stay: { roomNos: roomNosFor(code, s.stay.rooms.length), checkIn: s.stay.checkIn, checkOut: s.stay.checkOut, nights: nightsBetween(s.stay), rooms: s.stay.rooms, room: s.room.name, bed: s.room.bed, meal: s.rate.meal, freeCancellation: s.rate.freeCancellation, address: s.hotel.address, stars: s.hotel.stars, slug: s.hotel.slug, location: s.hotel.location } }),
        ...(s.kind === 'flight' && {
          passengers: s.passengers,
          flights: s.itinerary.segments.map((x, i) => ({ airline: x.airline, durationMin: x.durationMin, ...legExtras(code, i, x.from, x.departure, s.passengers), number: x.number, from: x.from, to: x.to, date: x.date, departure: x.departure, arrival: x.arrival, cabin: x.cabin, baggageKg: x.baggageKg, stops: x.stops.length, refundable: x.refundable })),
        }),
        ...(s.kind === 'service' && { service: { detail: s.detail, units: s.units, info: serviceInfo(code, s.service, s.units) } }),
      },
    };
    this.bookings.update((list) => [booking, ...list]);
    save('sg.bookings', this.bookings());
    this.selection.set(null);
    save('sg.selection', null);
    this.promoCode.set('');
    this.usePoints.set(false);
    return booking;
  }

  cancel(code: string, reason?: Booking['cancelReason']): number | null {
    const b = this.bookings().find((x) => x.code === code);
    if (!b || b.cancelledAt || b.date < isoDate()) return null;
    const refund = refundFor(b);
    this.bookings.update((list) => list.map((x) => (x.code === code ? { ...x, cancelledAt: new Date().toISOString(), refund, cancelReason: reason } : x)));
    save('sg.bookings', this.bookings());
    return refund;
  }

  reschedule(code: string, date: string): number | null {
    const b = this.bookings().find((x) => x.code === code);
    const n = b ? Math.round((Date.parse(date) - Date.parse(b.date)) / 86_400_000) : 0;
    if (!b || !n || b.cancelledAt || b.rescheduledFrom || b.date < isoDate() || date < isoDate(1)) return null;
    const fee = refundFor(b) ? 0 : Math.round(b.total * 0.1);
    const d = b.detail;
    const detail = d && { ...d, ...(d.stay && { stay: { ...d.stay, checkIn: addDays(d.stay.checkIn, n), checkOut: addDays(d.stay.checkOut, n) } }), ...(d.flights && { flights: d.flights.map((f) => ({ ...f, date: addDays(f.date, n) })) }) };
    this.bookings.update((list) => list.map((x) => (x.code === code ? { ...x, date, detail, rescheduledFrom: b.date, rescheduleFee: fee } : x)));
    save('sg.bookings', this.bookings());
    return fee;
  }

  checkIn(code: string, leg: number, seats: string[]): boolean {
    const b = this.bookings().find((x) => x.code === code);
    const f = b?.detail?.flights?.[leg];
    if (!b || !f || b.cancelledAt || b.date < isoDate() || seats.length !== (b.detail?.passengers ?? 1)) return false;
    const flights = b.detail!.flights!.map((x, i) => (i === leg ? { ...x, seats, checkedIn: true } : x));
    this.bookings.update((list) => list.map((x) => (x.code === code ? { ...x, detail: { ...x.detail!, flights } } : x)));
    save('sg.bookings', this.bookings());
    return true;
  }

  review(code: string, rating: number, text: string): boolean {
    const b = this.bookings().find((x) => x.code === code);
    if (!b || b.cancelledAt || b.date >= isoDate() || b.review || rating < 1 || rating > 5) return false;
    const review = { rating, ...(text.trim() && { text: text.trim().slice(0, 300) }), at: new Date().toISOString() };
    this.bookings.update((list) => list.map((x) => (x.code === code ? { ...x, review } : x)));
    save('sg.bookings', this.bookings());
    return true;
  }

  refresh(): void {
    clearTimeout(this.timer);
    this.loading.set(true);
    this.timer = setTimeout(() => this.loading.set(false), 450);
  }
}
