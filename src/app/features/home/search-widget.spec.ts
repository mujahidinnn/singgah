import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BookingStore } from '../../core/services/booking-store.service';
import { SearchWidget } from './search-widget';

describe('SearchWidget', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('commits a hotel pick to the store and rejects identical airports', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const widget = TestBed.createComponent(SearchWidget).componentInstance;
    const store = TestBed.inject(BookingStore);

    widget.destination.set('hotel:marina-pearl-resort');
    widget.search();
    expect(store.hotelSearch().city).toBe('dubai');
    expect(store.hotelResults().map((h) => h.slug)).toEqual(['marina-pearl-resort']);
    expect(navigate).toHaveBeenCalledWith(['/hotels/search']);

    navigate.mockClear();
    widget['tab'].set('flights');
    widget.legs.set([{ from: 'RUH', to: 'RUH', date: widget.checkIn() }]);
    widget.search();
    expect(navigate).not.toHaveBeenCalled();
  });
});
