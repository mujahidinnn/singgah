import { Component, computed, inject, input, signal } from '@angular/core';
import { BookingStore } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { SearchWidget } from '../home/search-widget';

@Component({
  selector: 'app-search-bar',
  imports: [SearchWidget, TranslatePipe],
  host: { class: 'sticky top-[var(--header-h,61px)] z-30 block border-b border-slate-200 bg-white' },
  template: `
    <div class="mx-auto flex max-w-[88rem] items-center gap-3 px-4 sm:px-6 lg:px-8 py-3">
      <div class="min-w-0 flex-1">
        <p class="font-extrabold leading-tight">{{ title() }}</p>
        <p class="mt-0.5 text-xs text-slate-500">{{ details() }}</p>
      </div>
      <button type="button" class="shrink-0 rounded-xl border border-brand px-4 py-2 text-sm font-bold text-brand" [attr.aria-expanded]="editing()" (click)="editing.set(!editing())">
        {{ (editing() ? 'close' : 'modify') | t }}
      </button>
    </div>
    @if (editing()) {
      <div class="mx-auto max-h-[60dvh] max-w-[88rem] overflow-auto px-4 sm:px-6 lg:px-8 pb-4">
        <app-search-widget [initialTab]="mode()" (searched)="editing.set(false)" />
      </div>
    }
  `,
})
export class SearchBar {
  private readonly store = inject(BookingStore);
  private readonly data = inject(MockDataService);
  private readonly i18n = inject(I18nService);
  readonly mode = input.required<'hotels' | 'flights'>();
  protected readonly editing = signal(false);

  protected readonly title = computed(() => {
    if (this.mode() === 'hotels') {
      const city = this.data.destinations.find((d) => d.id === this.store.hotelSearch().city)!;
      return `${this.i18n.pick(city.name)}, ${this.i18n.pick(city.country)}`;
    }
    const { legs, tripType } = this.store.flightSearch();
    const shown = tripType === 'multi-city' ? legs : legs.slice(0, 1);
    const name = (code: string) => this.i18n.pick(this.data.airports.find((a) => a.code === code)!.city);
    const arrow = this.i18n.dir() === 'rtl' ? '←' : '→';
    return shown.map((l) => `${name(l.from)} ${arrow} ${name(l.to)}`).join(' · ');
  });

  private join(...parts: string[]) {
    return parts.map((p) => p.replaceAll(' ', '\u00A0')).join(' · ');
  }

  private range(a: string, b?: string) {
    return b ? this.i18n.dateRange(a, b) : this.i18n.date(a);
  }

  protected readonly details = computed(() => {
    if (this.mode() === 'hotels') {
      const s = this.store.hotelSearch();
      return this.join(this.range(s.checkIn, s.checkOut), this.i18n.t('nights', { n: this.store.nights() }), this.i18n.t('guests.summary', { rooms: s.rooms.length, guests: this.store.guestCount() }));
    }
    const s = this.store.flightSearch();
    const dates = s.tripType === 'round-trip' ? this.range(s.legs[0].date, s.returnDate) : this.range(s.legs[0].date);
    return this.join(dates, `${this.i18n.t('passengers')}: ${s.passengers}`, this.i18n.t(`cabin.${s.cabin}`));
  });
}
