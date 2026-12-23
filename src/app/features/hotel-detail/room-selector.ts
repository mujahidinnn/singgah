import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Hotel, RateOption, Room } from '../../core/models/hotel.model';
import { BookingStore } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { TranslationKey } from '../../core/services/translations';
import { Icon } from '../../shared/components/icon';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-room-selector',
  imports: [Icon, TranslatePipe, CurrencyConvertPipe],
  host: { class: 'block space-y-4' },
  template: `
    @for (room of hotel().rooms; track room.id) {
      @let problem = blocked(room);
      <article class="card overflow-hidden">
        <div class="flex flex-col gap-4 p-4 sm:flex-row">
          <img [src]="room.image" [alt]="i18n.pick(room.name)" loading="lazy" class="h-40 rounded-xl bg-slate-200 object-cover sm:h-28 sm:w-44" />
          <div class="space-y-1 text-sm">
            <h3 class="text-base font-extrabold">{{ i18n.pick(room.name) }}</h3>
            <p class="text-slate-500">{{ i18n.pick(room.bed) }} · {{ 'roomSize' | t: { n: room.sizeSqm } }}</p>
            <p class="flex items-center gap-1 text-slate-500" role="img" [attr.aria-label]="'maxGuests' | t: { n: room.maxGuests }">
              @for (i of guests(room); track i) { <app-icon name="user" class="h-4 w-4" /> }
            </p>
            @if (room.roomsLeft <= 3) { <p class="text-xs font-bold text-amber-700">{{ 'onlyLeft' | t: { n: room.roomsLeft } }}</p> }
            @if (problem) { <p class="text-xs font-bold text-red-600">{{ problem | t }}</p> }
          </div>
        </div>
        <ul class="divide-y divide-slate-100 border-t border-slate-100">
          @for (rate of room.rates; track rate.id) {
            <li class="flex flex-wrap items-center gap-3 px-4 py-3">
              <div class="min-w-40 flex-1 text-sm">
                <p class="font-bold">{{ $any('meal.' + rate.meal) | t }}</p>
                <p class="text-xs font-semibold" [class]="rate.freeCancellation ? 'text-success' : 'text-slate-500'">{{ (rate.freeCancellation ? 'freeCancellation' : 'nonRefundable') | t }}</p>
              </div>
              <div class="text-end">
                <p class="text-lg font-extrabold"><bdi>{{ rate.price | price }}</bdi></p>
                <p class="text-xs text-slate-500">
                  @if (rate.price > room.rates[0].price) { <bdi class="font-semibold">+{{ rate.price - room.rates[0].price | price }}</bdi> · }
                  {{ 'perNight' | t }}
                </p>
              </div>
              <button type="button" class="btn-primary py-2" [disabled]="!!problem" (click)="book(room, rate)">{{ 'bookNow' | t }}</button>
            </li>
          }
        </ul>
      </article>
    }
  `,
})
export class RoomSelector {
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);
  readonly hotel = input.required<Hotel>();

  private readonly largestParty = computed(() => Math.max(...this.store.hotelSearch().rooms.map((r) => r.adults + r.childAges.length)));

  blocked(room: Room): TranslationKey | null {
    if (this.largestParty() > room.maxGuests) return 'tooManyGuests';
    return this.store.hotelSearch().rooms.length > room.roomsLeft ? 'notEnoughRooms' : null;
  }

  protected guests(room: Room) {
    return Array.from({ length: room.maxGuests }, (_, i) => i);
  }

  book(room: Room, rate: RateOption) {
    if (this.blocked(room)) return;
    this.store.hotelSearch.update((s) => ({ ...s, city: this.hotel().city }));
    this.store.select({ kind: 'hotel', hotel: this.hotel(), room, rate });
    this.router.navigate(['/checkout']);
  }
}
