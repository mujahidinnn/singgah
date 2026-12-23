import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BookingStore } from '../../core/services/booking-store.service';
import { HOTELS } from '../../core/data/hotels.mock';
import { RoomSelector } from './room-selector';

describe('RoomSelector', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('refuses a room too small for the party, otherwise selects it', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(RoomSelector);
    const hotel = HOTELS[2];
    fixture.componentRef.setInput('hotel', hotel);
    const store = TestBed.inject(BookingStore);
    const [twin, , suite] = hotel.rooms;
    store.hotelSearch.update((s) => ({ ...s, rooms: [{ adults: 4, childAges: [] }] }));

    fixture.componentInstance.book(twin, twin.rates[0]);
    expect(store.selection()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();

    fixture.componentInstance.book(suite, suite.rates[0]);
    expect(store.selection()).toMatchObject({ kind: 'hotel', room: { id: suite.id } });
    expect(store.hotelSearch().city).toBe(hotel.city);
    expect(navigate).toHaveBeenCalledWith(['/checkout']);
  });
});
