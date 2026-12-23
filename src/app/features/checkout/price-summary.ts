import { Component, computed, inject, signal } from '@angular/core';
import { BookingStore, POINT_VALUE, nightsBetween } from '../../core/services/booking-store.service';
import { CurrencyService } from '../../core/services/currency.service';
import { I18nService } from '../../core/services/i18n.service';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { AirlineLogo } from '../../shared/components/airline-logo';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

@Component({
  selector: 'app-price-summary',
  imports: [AirlineLogo, TranslatePipe, CurrencyConvertPipe, DateFormatPipe],
  host: { class: 'card block space-y-3 p-5 text-sm' },
  template: `
    @if (store.selection(); as s) {
      <h2 class="text-lg font-extrabold">{{ 'summary' | t }}</h2>
      @if (s.kind === 'hotel') {
        <div class="flex gap-3">
          <img [src]="s.room.image" alt="" class="h-16 w-20 rounded-lg bg-slate-200 object-cover" />
          <div class="min-w-0">
            <p class="font-bold">{{ i18n.pick(s.hotel.name) }}</p>
            <p class="text-xs text-gold">{{ '★'.repeat(s.hotel.stars) }}</p>
            <p class="text-xs text-slate-500">{{ i18n.pick(s.room.name) }} · {{ $any('meal.' + s.rate.meal) | t }}</p>
          </div>
        </div>
        <dl class="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
          <div><dt class="text-slate-500">{{ 'checkIn' | t }}</dt><dd class="font-bold"><bdi>{{ s.stay.checkIn | fdate }}</bdi></dd></div>
          <div><dt class="text-slate-500">{{ 'checkOut' | t }}</dt><dd class="font-bold"><bdi>{{ s.stay.checkOut | fdate }}</bdi></dd></div>
        </dl>
        <p class="text-xs font-bold" [class]="s.rate.freeCancellation ? 'text-success' : 'text-slate-500'">{{ (s.rate.freeCancellation ? 'freeCancellation' : 'nonRefundable') | t }}</p>
      } @else if (s.kind === 'service') {
        <div class="rounded-xl bg-slate-50 p-3 text-xs">
          <p class="font-bold">{{ i18n.pick(s.title) }}</p>
          <p class="text-slate-500">{{ i18n.pick(s.detail) }}</p>
          <p class="mt-1 text-slate-500"><bdi>{{ s.date | fdate }}</bdi></p>
        </div>
      } @else {
        @for (f of s.itinerary.segments; track $index) {
          <div class="rounded-xl bg-slate-50 p-3 text-xs">
            <p class="flex items-center gap-2 font-bold"><app-airline-logo [airline]="f.airline" size="h-8 w-8" />{{ i18n.pick(f.airline.name) }} · <bdi>{{ f.number }}</bdi></p>
            <p class="text-slate-500" dir="ltr">{{ f.from }} {{ f.departure }} → {{ f.to }} {{ f.arrival }} · {{ f.date | fdate }}</p>
          </div>
        }
      }

      @if (store.priceSummary(); as p) {
        <div class="space-y-1 border-t border-slate-100 pt-3">
          <p class="flex justify-between gap-2">
            <span class="text-slate-500">
              @if (s.kind === 'hotel') { {{ 'summary.nights' | t: { price: (p.unitPrice | price), nights: nights(), rooms: s.stay.rooms.length } }} }
              @else if (s.kind === 'service') { {{ serviceKey(s.service) | t: { price: (p.unitPrice | price), n: s.units } }} }
              @else { {{ 'summary.passengers' | t: { price: (p.unitPrice | price), n: s.passengers } }} }
            </span>
            <bdi>{{ p.subtotal | price }}</bdi>
          </p>
          @if (p.discount) {
            <p class="flex justify-between font-bold text-success"><span>{{ 'summary.discount' | t: { code: store.promoCode() } }}</span><bdi>−{{ p.discount | price }}</bdi></p>
          }
          @if (p.pointsDiscount) {
            <p class="flex justify-between font-bold text-success"><span>{{ i18n.x('Points', 'النقاط', 'Poin') }} ({{ p.points }})</span><bdi>−{{ p.pointsDiscount | price }}</bdi></p>
          }
          <p class="flex justify-between"><span class="text-slate-500">{{ 'summary.taxes' | t }}</span><bdi>{{ p.taxes | price }}</bdi></p>
        </div>

        <form class="flex gap-2" (submit)="$event.preventDefault(); apply(code.value)">
          <input #code class="field min-w-0 py-2 uppercase" [value]="store.promoCode()" [placeholder]="'promo' | t" [attr.aria-label]="'promo' | t" />
          <button class="rounded-xl border border-brand px-4 font-bold text-brand">{{ 'apply' | t }}</button>
        </form>
        @if (invalid()) { <p class="text-xs font-bold text-red-600" role="alert">{{ 'promo.invalid' | t }}</p> }
        @else if (store.promoCode()) { <p class="text-xs font-bold text-success" role="status">{{ 'promo.applied' | t: { code: store.promoCode() } }}</p> }

        @if (store.pointsBalance() > 0) {
          <label class="flex cursor-pointer items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs">
            <input type="checkbox" class="mt-0.5 h-4 w-4 accent-brand" [checked]="store.usePoints()" (change)="store.usePoints.set($any($event.target).checked)" />
            <span><b>{{ i18n.x('Use my points', 'استخدم نقاطي', 'Pakai poin saya') }}</b> · {{ store.pointsBalance() }} {{ i18n.x('points available', 'نقطة متاحة', 'poin tersedia') }}<br /><span class="text-slate-600">{{ i18n.x('Up to 30% of the price; 1 point = ', 'حتى 30% من السعر؛ كل نقطة = ', 'Maksimal 30% dari harga; 1 poin = ') }}<bdi>{{ pointValue | price }}</bdi></span></span>
          </label>
        }

        <p class="flex justify-between border-t border-slate-100 pt-3 text-lg font-extrabold"><span>{{ 'summary.total' | t }}</span><bdi data-testid="total">{{ p.total | price }}</bdi></p>

        <div class="rounded-xl bg-brand-50 p-3">
          <div class="flex items-center justify-between gap-2">
            <p class="font-bold text-brand-900">{{ 'split.title' | t }}</p>
            <div class="flex items-center gap-2" role="group" [attr.aria-label]="'split.people' | t">
              <button type="button" class="h-8 w-8 rounded-full border border-brand bg-white font-bold text-brand disabled:opacity-40" [disabled]="people() <= 1" [attr.aria-label]="'decrease' | t" (click)="people.set(people() - 1)">−</button>
              <output class="w-5 text-center font-extrabold" aria-live="polite">{{ people() }}</output>
              <button type="button" class="h-8 w-8 rounded-full border border-brand bg-white font-bold text-brand disabled:opacity-40" [disabled]="people() >= 12" [attr.aria-label]="'increase' | t" (click)="people.set(people() + 1)">+</button>
            </div>
          </div>
          @if (people() > 1) {
            <p class="mt-2 flex justify-between"><span class="text-slate-600">{{ 'split.each' | t }}</span><bdi class="font-extrabold text-brand">{{ p.total / people() | price }}</bdi></p>
            <a [href]="whatsapp(p.total)" target="_blank" rel="noopener noreferrer" class="mt-2 block rounded-lg bg-white py-2 text-center text-xs font-bold text-brand ring-1 ring-brand hover:bg-brand-50">{{ 'split.share' | t }}</a>
          }
        </div>
      }
    }
  `,
})
export class PriceSummaryCard {
  protected readonly store = inject(BookingStore);
  protected readonly i18n = inject(I18nService);
  protected readonly invalid = signal(false);
  protected readonly pointValue = POINT_VALUE;
  protected readonly money = inject(CurrencyService);
  protected readonly people = signal(1);
  protected readonly nights = computed(() => {
    const s = this.store.selection();
    return s?.kind === 'hotel' ? nightsBetween(s.stay) : 0;
  });

  protected whatsapp(total: number): string {
    const s = this.store.selection();
    const item = !s ? '' : s.kind === 'hotel' ? this.i18n.pick(s.hotel.name) : s.kind === 'service' ? this.i18n.pick(s.title) : s.itinerary.segments.map((f) => `${f.from}-${f.to}`).join(', ');
    const n = this.people();
    const text = this.i18n.t('split.message', { item, total: this.money.format(total), each: this.money.format(total / n), n });
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  protected serviceKey(service: 'car' | 'train' | 'taxi' | 'tour' | 'guide') {
    return ({ car: 'summary.days', train: 'summary.tickets', taxi: 'summary.rides', tour: 'summary.persons', guide: 'summary.days' } as const)[service];
  }

  protected apply(code: string) {
    this.invalid.set(!this.store.applyPromo(code) && !!code.trim());
  }
}
