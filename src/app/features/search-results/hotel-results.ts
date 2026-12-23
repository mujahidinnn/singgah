import { Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';
import { TranslationKey } from '../../core/services/translations';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { HotelSort } from '../../core/models/booking.model';
import { BookingStore } from '../../core/services/booking-store.service';
import { SkeletonCard } from '../../shared/components/skeleton-card';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { FiltersSidebar } from './filters-sidebar';
import { CompareBar } from './compare-dialog';
import { HotelCard } from './hotel-card';
import { SearchBar } from './search-bar';

@Component({
  imports: [CompareBar, Select, SearchBar, FiltersSidebar, HotelCard, SkeletonCard, TranslatePipe],
  template: `
    <app-search-bar mode="hotels" />
    <div class="mx-auto grid max-w-[88rem] grid-cols-1 items-start gap-6 px-4 sm:px-6 lg:px-8 pt-6 lg:grid-cols-[17rem_1fr]">
      <aside class="card hidden p-4 lg:block"><app-filters-sidebar /></aside>

      <section class="min-w-0">
        <div class="mb-4 flex flex-wrap items-center gap-2">
          <h1 class="me-auto text-lg font-extrabold" aria-live="polite">{{ 'results.count' | t: { n: store.hotelResults().length } }}</h1>
          <button type="button" class="rounded-xl border border-brand bg-white px-3 py-2 text-sm font-bold text-brand lg:hidden" (click)="openSheet()">{{ 'filters' | t }}</button>
          <app-select class="w-full sm:hidden" variant="compact" [label]="'sort' | t" [options]="sortOpts()" [value]="store.hotelSort()" (valueChange)="store.sortHotels($any($event))" />
          <div class="hidden max-w-full flex-wrap gap-1 rounded-xl bg-white p-1 sm:flex" role="group" [attr.aria-label]="'sort' | t">
            @for (s of sorts; track s) {
              <button type="button" class="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold" [class]="store.hotelSort() === s ? 'bg-brand text-white' : 'text-slate-600'"
                [attr.aria-pressed]="store.hotelSort() === s" (click)="store.sortHotels(s)">{{ $any('sort.' + s) | t }}</button>
            }
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4">
          @if (store.loading()) {
            @for (i of [1, 2, 3]; track i) { <app-skeleton-card /> }
          } @else {
            @for (hotel of store.hotelResults(); track hotel.id) {
              <app-hotel-card [hotel]="hotel" />
            } @empty {
              <div class="card p-8 text-center">
                <p class="mb-4">{{ 'results.empty' | t }}</p>
                <button type="button" class="btn-primary" (click)="store.resetFilters()">{{ 'filters.reset' | t }}</button>
              </div>
            }
          }
        </div>
      </section>
    </div>

    <app-compare />

    <dialog #sheet class="sheet">
      @if (sheetOpen) {
        <app-filters-sidebar />
        <button type="button" class="btn-primary sticky bottom-0 mt-4 w-full" (click)="sheet.close()">{{ 'filters.apply' | t: { n: store.hotelResults().length } }}</button>
      }
    </dialog>
  `,
})
export default class HotelResults {
  protected readonly store = inject(BookingStore);
  protected readonly sorts: HotelSort[] = ['recommended', 'price', 'rating', 'distance'];
  private readonly i18n = inject(I18nService);
  protected readonly sortOpts = computed(() => this.sorts.map((s): SelectOption => ({ value: s, label: this.i18n.t(('sort.' + s) as TranslationKey) })));
  private readonly sheet = viewChild.required<ElementRef<HTMLDialogElement>>('sheet');
  protected sheetOpen = false;

  protected openSheet() {
    this.sheetOpen = true;
    this.sheet().nativeElement.showModal();
  }
}
