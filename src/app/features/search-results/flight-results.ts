import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { TranslationKey } from '../../core/services/translations';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { Router } from '@angular/router';
import { FlightSort, Itinerary } from '../../core/models/booking.model';
import { Flight } from '../../core/models/flight.model';
import { BookingStore } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { Icon } from '../../shared/components/icon';
import { SkeletonCard } from '../../shared/components/skeleton-card';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { AirlineLogo } from '../../shared/components/airline-logo';
import { FlightSegment } from './flight-segment';
import { SearchBar } from './search-bar';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

@Component({
  imports: [AirlineLogo, Select, SearchBar, FlightSegment, SkeletonCard, Icon, TranslatePipe, CurrencyConvertPipe, DateFormatPipe],
  templateUrl: './flight-results.html',
})
export default class FlightResults {
  protected readonly store = inject(BookingStore);
  protected readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly drawer = viewChild.required<ElementRef<HTMLDialogElement>>('drawer');

  protected readonly wide = matchMedia('(min-width: 1024px)').matches;
  protected readonly sorts: FlightSort[] = ['recommended', 'price', 'duration', 'departure'];
  protected readonly sortOpts = computed(() => this.sorts.map((s): SelectOption => ({ value: s, label: this.i18n.t(('sort.' + s) as TranslationKey) })));
  protected readonly picked = signal<Itinerary | null>(null);
  protected readonly passengers = computed(() => this.store.flightSearch().passengers);
  protected readonly airlines = computed(() => this.store.itineraries().map((i) => i.segments[0].airline));

  protected baggage(segments: Flight[]) {
    return Math.min(...segments.map((s) => s.baggageKg));
  }
  protected toggleAirline(code: string) {
    const list = this.store.flightFilters().airlines;
    this.store.updateFlightFilters({ airlines: list.includes(code) ? list.filter((c) => c !== code) : [...list, code] });
  }
  protected open(itinerary: Itinerary) {
    this.picked.set(itinerary);
    this.drawer().nativeElement.showModal();
  }
  protected confirm(itinerary: Itinerary) {
    this.store.select({ kind: 'flight', itinerary });
    this.drawer().nativeElement.close();
    this.router.navigate(['/checkout']);
  }
}
