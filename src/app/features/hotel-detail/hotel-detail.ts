import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingStore, VAT, lowestPrice } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { HotelMap } from '../../shared/components/hotel-map';
import { Icon } from '../../shared/components/icon';
import { RatingBadge } from '../../shared/components/rating-badge';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { GuestsPicker } from '../home/guests-picker';
import { Gallery } from './gallery-modal';
import { RoomSelector } from './room-selector';

@Component({
  imports: [RouterLink, HotelMap, Gallery, RoomSelector, RatingBadge, DateRangePicker, GuestsPicker, Icon, TranslatePipe, CurrencyConvertPipe],
  templateUrl: './hotel-detail.html',
})
export default class HotelDetail {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(BookingStore);
  private readonly data = inject(MockDataService);
  private readonly document = inject(DOCUMENT);

  readonly slug = input.required<string>();
  protected readonly hotel = computed(() => this.data.hotelBySlug(this.slug()));
  protected readonly city = computed(() => this.data.destinations.find((d) => d.id === this.hotel()?.city));
  protected readonly price = computed(() => lowestPrice(this.hotel()!));
  protected readonly stayTotal = computed(() => this.price() * this.store.nights() * this.store.hotelSearch().rooms.length * (1 + VAT));
  protected readonly scores = computed(() => Object.entries(this.hotel()!.breakdown));
  protected readonly sections = ['overview', 'rooms', 'amenities', 'reviews', 'location'] as const;
  protected readonly copied = signal(false);

  constructor() {
    effect(() => {
      const h = this.hotel();
      if (h) untracked(() => this.store.viewed(h.slug));
    });
  }

  protected jump(id: string) {
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  protected patchSearch(patch: Partial<ReturnType<BookingStore['hotelSearch']>>) {
    this.store.hotelSearch.update((s) => ({ ...s, ...patch }));
  }

  protected showCity() {
    this.patchSearch({ city: this.hotel()!.city });
    this.store.resetFilters();
  }

  protected async share() {
    const data = { title: this.i18n.pick(this.hotel()!.name), url: this.document.location.href };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
    }
  }
}
