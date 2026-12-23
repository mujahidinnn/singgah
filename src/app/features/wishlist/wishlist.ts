import { Component, computed, inject } from '@angular/core';
import { heroBg } from '../../core/data/destinations.mock';
import { RouterLink } from '@angular/router';
import { BookingStore } from '../../core/services/booking-store.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { HotelCard } from '../search-results/hotel-card';
import { RecentlyViewed } from './recently-viewed';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink, TranslatePipe, HotelCard, RecentlyViewed],
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-10 pt-10 text-white" [style.background-image]="hero">
      <div class="mx-auto flex max-w-[88rem] flex-wrap items-end justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ 'wishlist.title' | t }}</h1>
        @if (hotels().length) { <button type="button" class="text-sm underline" (click)="store.clearWishlist()">{{ 'wishlist.clear' | t }}</button> }
      </div>
    </section>
    <div class="mx-auto max-w-[88rem] space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      @if (hotels().length) {
        <div class="grid gap-4">
          @for (h of hotels(); track h.id) { <app-hotel-card [hotel]="h" /> }
        </div>
      } @else {
        <div class="card p-8 text-center">
          <p class="mb-4 text-slate-600">{{ 'wishlist.empty' | t }}</p>
          <a routerLink="/" [queryParams]="{ tab: 'hotels' }" class="btn-primary">{{ 'wishlist.browse' | t }}</a>
        </div>
      }
      <app-recently-viewed />
    </div>
  `,
})
export default class Wishlist {
  protected readonly hero = heroBg('1555400038-63f5ba517a47');
  protected readonly store = inject(BookingStore);
  private readonly data = inject(MockDataService);
  protected readonly hotels = computed(() => this.store.wishlist().flatMap((id) => this.data.hotels.find((h) => h.id === id) ?? []));
}
