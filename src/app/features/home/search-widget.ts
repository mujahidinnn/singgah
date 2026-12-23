import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { Select, SelectOption } from '../../shared/components/select';
import { Router } from '@angular/router';
import { FlightLeg } from '../../core/models/booking.model';
import { CabinClass, TripType } from '../../core/models/flight.model';
import { CityId } from '../../core/models/hotel.model';
import { BookingStore, DEFAULT_FILTERS, DEFAULT_FLIGHT_FILTERS, addDays } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { TranslationKey } from '../../core/services/translations';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { Icon } from '../../shared/components/icon';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { Autocomplete, Option } from './autocomplete';
import { GuestsPicker } from './guests-picker';

export type SearchTab = 'hotels' | 'flights' | 'packages';

const CITY_AIRPORT: Record<CityId, string> = { bali: 'DPS', jakarta: 'CGK', yogyakarta: 'YIA', bandung: 'BDO', lombok: 'LOP', 'labuan-bajo': 'LBJ', makkah: 'JED', dubai: 'DXB', riyadh: 'RUH', jeddah: 'JED', istanbul: 'IST', cairo: 'CAI' };

@Component({
  selector: 'app-search-widget',
  imports: [Select, Autocomplete, GuestsPicker, DateRangePicker, Icon, TranslatePipe],
  host: { class: 'card block p-4 sm:p-6' },
  templateUrl: './search-widget.html',
})
export class SearchWidget {
  protected readonly router = inject(Router);
  private readonly store = inject(BookingStore);
  private readonly data = inject(MockDataService);
  protected readonly i18n = inject(I18nService);
  protected readonly cabinOpts = computed(() => this.cabins.map((c): SelectOption => ({ value: c, label: this.i18n.t(('cabin.' + c) as TranslationKey) })));

  readonly initialTab = input<SearchTab>('hotels');
  readonly searched = output<void>();
  protected readonly tab = linkedSignal(this.initialTab);
  protected readonly error = signal<TranslationKey | null>(null);

  protected readonly tabs = [
    { id: 'hotels', key: 'tab.hotels', icon: 'bed' },
    { id: 'flights', key: 'tab.flights', icon: 'plane' },
    { id: 'packages', key: 'tab.packages', icon: 'package' },
    { id: 'cars', key: 'nav.cars', icon: 'car', route: '/car-rental' },
    { id: 'trains', key: 'nav.trains', icon: 'train', route: '/trains' },
  ] as const;
  protected choose(item: { id: string; route?: string }) {
    if (item.route) this.router.navigate([item.route]);
    else { this.tab.set(item.id as SearchTab); this.error.set(null); }
  }

  protected readonly tripTypes: TripType[] = ['round-trip', 'one-way', 'multi-city'];
  protected readonly cabins: CabinClass[] = ['economy', 'business', 'first'];

  private readonly hotel = this.store.hotelSearch();
  readonly destination = signal<string>(this.hotel.city);
  readonly checkIn = signal(this.hotel.checkIn);
  readonly checkOut = signal(this.hotel.checkOut);
  readonly rooms = signal(this.hotel.rooms);

  private readonly flight = this.store.flightSearch();
  readonly tripType = signal(this.flight.tripType);
  readonly legs = signal<FlightLeg[]>(this.flight.legs);
  readonly returnDate = signal(this.flight.returnDate);
  readonly passengers = signal(this.flight.passengers);
  readonly cabin = signal(this.flight.cabin);
  protected readonly shownLegs = computed(() => (this.tripType() === 'multi-city' ? this.legs() : this.legs().slice(0, 1)));

  protected readonly destinationOptions = computed<Option[]>(() => [
    ...this.data.destinations.map((d): Option => ({
      id: d.id, icon: 'pin', title: this.i18n.pick(d.name), subtitle: this.i18n.pick(d.country),
      keywords: `${d.name.en} ${d.name.ar} ${d.country.en} ${d.country.ar}`, popular: d.popular,
    })),
    ...this.data.hotels.map((h): Option => {
      const city = this.data.destinations.find((d) => d.id === h.city)!;
      return {
        id: `hotel:${h.slug}`, icon: 'building', title: this.i18n.pick(h.name),
        subtitle: `${this.i18n.pick(city.name)}, ${this.i18n.pick(city.country)}`,
        keywords: `${h.name.en} ${h.name.ar} ${city.name.en} ${city.name.ar}`, popular: false,
      };
    }),
  ]);

  protected readonly airportOptions = computed<Option[]>(() =>
    this.data.airports.map((a) => ({
      id: a.code, icon: 'plane', title: `${this.i18n.pick(a.city)} (${a.code})`, subtitle: this.i18n.pick(a.name),
      keywords: `${a.code} ${a.city.en} ${a.city.ar} ${a.name.en} ${a.name.ar}`,
    })));

  protected setLeg(index: number, patch: Partial<FlightLeg>) {
    this.legs.update((legs) => {
      const next = legs.map((l, i) => (i === index ? { ...l, ...patch } : l));
      for (let i = 1; i < next.length; i++) if (next[i].date < next[i - 1].date) next[i] = { ...next[i], date: next[i - 1].date };
      return next;
    });
    if (this.returnDate() < this.legs()[0].date) this.returnDate.set(this.legs()[0].date);
  }

  protected swap(index: number) {
    const { from, to } = this.legs()[index];
    this.setLeg(index, { from: to, to: from });
  }

  protected setTrip(type: TripType) {
    this.tripType.set(type);
    this.error.set(null);
    if (type === 'multi-city' && this.legs().length < 2) this.addLeg();
  }

  protected addLeg() {
    this.legs.update((legs) => {
      const last = legs[legs.length - 1];
      return [...legs, { from: last.to, to: last.from, date: addDays(last.date, 3) }];
    });
  }

  protected removeLeg(index: number) {
    this.legs.update((legs) => legs.filter((_, i) => i !== index));
  }

  protected setPassengers(value: string) {
    this.passengers.set(Math.min(9, Math.max(1, Math.trunc(+value) || 1)));
  }

  search() {
    this.error.set(null);
    if (this.tab() === 'flights') return this.searchFlights();

    const [kind, slug] = this.destination().split(':');
    const hotel = kind === 'hotel' ? this.data.hotelBySlug(slug) : undefined;
    const city = hotel?.city ?? this.data.destinations.find((d) => d.id === kind)?.id;
    if (!city) return this.error.set('error.pick');

    if (this.tab() === 'packages') {
      const from = this.legs()[0].from;
      const to = CITY_AIRPORT[city];
      if (from === to) return this.error.set('error.sameAirport');
      this.store.flightSearch.set({
        tripType: 'round-trip', legs: [{ from, to, date: this.checkIn() }], returnDate: this.checkOut(),
        passengers: Math.min(9, this.rooms().reduce((n, r) => n + r.adults + r.childAges.length, 0)), cabin: this.cabin(),
      });
    }
    this.store.hotelSearch.set({ city, checkIn: this.checkIn(), checkOut: this.checkOut(), rooms: this.rooms() });
    this.store.updateFilters({ ...DEFAULT_FILTERS, name: hotel ? this.i18n.pick(hotel.name) : '' });
    this.searched.emit();
    this.router.navigate(['/hotels/search']);
  }

  private searchFlights() {
    if (this.shownLegs().some((l) => l.from === l.to)) return this.error.set('error.sameAirport');
    this.store.flightSearch.set({
      tripType: this.tripType(), legs: this.shownLegs(), returnDate: this.returnDate(),
      passengers: this.passengers(), cabin: this.cabin(),
    });
    this.store.updateFlightFilters(DEFAULT_FLIGHT_FILTERS);
    this.searched.emit();
    this.router.navigate(['/flights/search']);
  }
}
