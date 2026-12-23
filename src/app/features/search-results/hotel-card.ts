import { Component, computed, inject, input, signal } from '@angular/core';
import { thumb } from '../../core/data/destinations.mock';
import { RouterLink } from '@angular/router';
import { Hotel } from '../../core/models/hotel.model';
import { BookingStore, matchingRates } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { TranslationKey } from '../../core/services/translations';
import { Icon } from '../../shared/components/icon';
import { RatingBadge } from '../../shared/components/rating-badge';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-hotel-card',
  imports: [RouterLink, Icon, RatingBadge, TranslatePipe, CurrencyConvertPipe],
  host: { class: 'card flex flex-col overflow-hidden md:flex-row', '[id]': 'hotel().slug' },
  templateUrl: './hotel-card.html',
})
export class HotelCard {
  protected readonly i18n = inject(I18nService);
  protected readonly thumb = thumb;
  protected readonly more = computed(() => this.hotel().amenities.slice(4).map((a) => this.i18n.t(`amenity.${a}` as TranslationKey)).join(', '));
  protected readonly store = inject(BookingStore);
  readonly hotel = input.required<Hotel>();
  protected readonly photo = signal(0);
  protected readonly comparing = computed(() => this.store.compare().includes(this.hotel().id));
  protected readonly saved = computed(() => this.store.wishlist().includes(this.hotel().id));
  private readonly rates = computed(() => matchingRates(this.hotel(), this.store.filters()));
  protected readonly price = computed(() => Math.min(...this.rates().map((r) => r.price)));
  protected readonly freeCancel = computed(() => this.rates().some((r) => r.freeCancellation));

  protected step(delta: number) {
    const n = this.hotel().images.length;
    this.photo.update((i) => (i + delta + n) % n);
  }
}
