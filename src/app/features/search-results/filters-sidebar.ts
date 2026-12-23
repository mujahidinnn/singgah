import { Component, computed, inject, linkedSignal } from '@angular/core';
import { MealPlan, PropertyType } from '../../core/models/hotel.model';
import { BookingStore, PRICE_RANGE } from '../../core/services/booking-store.service';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { MapPreview } from './map-preview';

const toggle = <T>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

@Component({
  selector: 'app-filters-sidebar',
  imports: [MapPreview, TranslatePipe, CurrencyConvertPipe],
  host: { class: 'block space-y-5 text-sm' },
  templateUrl: './filters-sidebar.html',
})
export class FiltersSidebar {
  protected readonly store = inject(BookingStore);
  protected readonly range = PRICE_RANGE;
  protected readonly filters = this.store.filters;
  protected readonly min = linkedSignal(() => this.filters().minPrice);
  protected readonly max = linkedSignal(() => this.filters().maxPrice);
  protected readonly fill = computed(() => ({
    start: (this.min() / PRICE_RANGE.max) * 100,
    end: 100 - (this.max() / PRICE_RANGE.max) * 100,
  }));

  protected readonly stars = [5, 4, 3];
  protected readonly types: PropertyType[] = ['hotel', 'apartment', 'resort'];
  protected readonly meals: MealPlan[] = ['breakfast', 'half-board'];
  protected readonly ratings = [0, 7, 8, 9];

  protected slide(which: 'min' | 'max', input: HTMLInputElement) {
    const value = +input.value;
    const next = which === 'min' ? Math.min(value, this.max()) : Math.max(value, this.min());
    input.value = String(next);
    this[which].set(next);
  }
  protected commitPrice() {
    this.store.updateFilters({ minPrice: this.min(), maxPrice: this.max() });
  }
  protected toggleStar(star: number) {
    this.store.updateFilters({ stars: toggle(this.filters().stars, star) });
  }
  protected toggleType(type: PropertyType) {
    this.store.updateFilters({ types: toggle(this.filters().types, type) });
  }
  protected toggleMeal(meal: MealPlan) {
    this.store.updateFilters({ meals: toggle(this.filters().meals, meal) });
  }
}
