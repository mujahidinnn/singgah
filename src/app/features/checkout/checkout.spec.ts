import { FormControl } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookingStore } from '../../core/services/booking-store.service';
import { HOTELS } from '../../core/data/hotels.mock';
import Checkout from './checkout';
import { cardNumber, expiry } from './validators';

describe('Checkout', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('validates card number and expiry', () => {
    expect(cardNumber(new FormControl('4242 4242 4242 4242'))).toBeNull();
    expect(cardNumber(new FormControl('4242 4242 4242 4241'))).not.toBeNull();
    expect(expiry(new FormControl('12/99'))).toBeNull();
    expect(expiry(new FormControl('01/20'))).not.toBeNull();
    expect(expiry(new FormControl('13/99'))).not.toBeNull();
  });

  it('books only with valid input, never storing card data, at the price selected', () => {
    const store = TestBed.inject(BookingStore);
    const hotel = HOTELS[0];
    store.select({ kind: 'hotel', hotel, room: hotel.rooms[0], rate: hotel.rooms[0].rates[0] });
    const total = store.priceSummary()!.total;
    store.hotelSearch.update((s) => ({ ...s, rooms: [...s.rooms, ...s.rooms] }));
    expect(store.priceSummary()!.total).toBe(total);

    const checkout = TestBed.createComponent(Checkout).componentInstance;
    const before = store.bookings().length;
    checkout.pay();
    expect(store.bookings()).toHaveLength(before);

    checkout.guest.patchValue({ firstName: 'Sara', lastName: 'Ali', email: 'sara@example.com', phone: '501234567' });
    checkout.card.setValue({ number: '4242424242424242', holder: 'Sara Ali', expiry: '12/99', cvc: '123' });
    checkout.pay();
    expect(checkout.booking()?.total).toBe(total);
    expect(store.bookings()).toHaveLength(before + 1);
    expect(store.selection()).toBeNull();
    expect(JSON.stringify(localStorage)).not.toContain('4242424242424242');
  });

  it('shows field errors after a submit with empty fields', async () => {
    const store = TestBed.inject(BookingStore);
    const hotel = HOTELS[0];
    store.select({ kind: 'hotel', hotel, room: hotel.rooms[0], rate: hotel.rooms[0].rates[0] });
    const fixture = TestBed.createComponent(Checkout);
    await fixture.whenStable();
    fixture.componentInstance.toPayment();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('[role=alert]').length).toBe(4);
  });
});
