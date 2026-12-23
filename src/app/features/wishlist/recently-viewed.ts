import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { thumb } from '../../core/data/destinations.mock';
import { BookingStore, lowestPrice } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-recently-viewed',
  imports: [RouterLink, TranslatePipe, CurrencyConvertPipe],
  host: { class: 'block' },
  template: `
    @if (hotels().length) {
      <div class="mb-3 flex items-center justify-between gap-3">
        <h2 class="text-2xl font-extrabold text-brand">{{ 'recent.title' | t }}</h2>
        <button type="button" class="text-sm font-semibold text-slate-500 underline hover:text-brand" (click)="store.clearRecent()">{{ 'recent.clear' | t }}</button>
      </div>
      <ul class="flex snap-x gap-4 overflow-x-auto pb-3 [scrollbar-width:none]">
        @for (h of hotels(); track h.slug) {
          <li class="w-56 shrink-0 snap-start">
            <a [routerLink]="['/hotels', h.slug]" class="card block overflow-hidden hover:shadow-lg">
              <img [src]="thumb(h.images[0], 640)" alt="" loading="lazy" decoding="async" class="h-32 w-full bg-slate-200 object-cover" />
              <span class="block p-3">
                <strong class="block truncate">{{ i18n.pick(h.name) }}</strong>
                <span class="text-xs text-slate-500">{{ i18n.pick(h.address) }}</span>
                <span class="mt-1 block text-sm font-extrabold text-brand"><bdi>{{ lowest(h) | price }}</bdi> <span class="text-xs font-normal text-slate-500">{{ 'perNight' | t }}</span></span>
              </span>
            </a>
          </li>
        }
      </ul>
    }
  `,
})
export class RecentlyViewed {
  protected readonly i18n = inject(I18nService);
  protected readonly thumb = thumb;
  protected readonly store = inject(BookingStore);
  private readonly data = inject(MockDataService);
  protected readonly lowest = (h: Parameters<typeof lowestPrice>[0]) => lowestPrice(h);
  protected readonly hotels = computed(() => this.store.recent().flatMap((s) => this.data.hotelBySlug(s) ?? []));
}
