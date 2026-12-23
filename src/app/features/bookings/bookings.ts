import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { heroBg } from '../../core/data/destinations.mock';
import { Booking, PaymentMethod, REASONS } from '../../core/models/booking.model';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { Icon } from '../../shared/components/icon';
import { KINDS, kindOf } from './kinds';

@Component({
  selector: 'app-bookings',
  imports: [RouterLink, Icon, CurrencyConvertPipe, TranslatePipe],
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-10 pt-10 text-white" [style.background-image]="hero">
      <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ 'nav.bookings' | t }}</h1>
        <p class="mt-2 text-white/80">{{ i18n.x('Your trips and reservations in one place.', 'رحلاتك وحجوزاتك في مكان واحد.') }}</p>
        <div class="mt-4 flex flex-wrap items-center gap-2">
          <a routerLink="/trips" class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand shadow-sm hover:bg-brand-50"><app-icon name="route" class="h-4 w-4" />{{ i18n.x('My trips timeline', 'جدول رحلاتي', 'Garis waktu perjalanan') }}</a>
          <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur" [attr.title]="i18n.x('Earned after the trip is completed. 1 point per 1 SAR spent.', 'تُكتسب بعد انتهاء الرحلة.', 'Didapat setelah perjalanan selesai. 1 poin per 1 SAR.')"><app-icon name="sparkles" class="h-4 w-4 text-gold" />{{ store.pointsBalance() }} {{ i18n.x('points', 'نقطة', 'poin') }}@if (store.pointsPending()) { <span class="font-normal text-white/70">· +{{ store.pointsPending() }} {{ i18n.x('pending', 'قيد الانتظار', 'menunggu') }}</span> }</span>
        </div>
      </div>
    </section>
    <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8 py-8">
      @if (recap(); as r) {
        <section class="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="recap-h">
          <h2 id="recap-h" class="font-extrabold">{{ i18n.x('Cancellation recap', 'ملخص الإلغاءات', 'Rekap pembatalan') }}</h2>
          <p class="mt-0.5 text-sm text-slate-500">{{ r.total }} {{ i18n.x('cancelled bookings', 'حجوزات ملغاة', 'pesanan dibatalkan') }} · {{ i18n.x('refunded', 'مُستردّ', 'direfund') }} <bdi>{{ r.refunded | price }}</bdi></p>
          <ul class="mt-3 space-y-2">
            @for (x of r.rows; track x.code) {
              <li class="grid grid-cols-[minmax(0,13rem)_1fr_2rem] sm:grid-cols-[16rem_1fr_2rem] items-center gap-3 text-sm">
                <span>{{ i18n.x(x.en, x.ar, x.id) }}</span>
                <span class="h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><span class="block h-full rounded-full bg-slate-500" [style.width.%]="x.pct"></span></span>
                <span class="text-end font-bold">{{ x.n }}</span>
              </li>
            }
          </ul>
        </section>
      }
      <p class="sr-only" role="status" aria-live="polite">{{ shown().length }} {{ i18n.x('bookings shown', 'حجوزات معروضة', 'pesanan ditampilkan') }}</p>
      @if (store.bookings().length) {
        <div class="mb-4 space-y-2" role="group" [attr.aria-label]="i18n.x('Filter bookings', 'تصفية الحجوزات', 'Filter pesanan')">
          <div class="flex flex-wrap gap-2">
            @for (c of statusChips(); track c.id) {
              <button type="button" class="rounded-full border px-3 py-1 text-sm font-semibold transition" [class]="status() === c.id ? 'border-brand bg-brand text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'" [attr.aria-pressed]="status() === c.id" (click)="status.set(c.id)">{{ i18n.x(c.en, c.ar, c.id_) }} <span class="opacity-70">{{ c.n }}</span></button>
            }
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="rounded-full border px-3 py-1 text-sm font-semibold transition" [class]="kind() === 'all' ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'" [attr.aria-pressed]="kind() === 'all'" (click)="kind.set('all')">{{ i18n.x('All types', 'كل الأنواع', 'Semua jenis') }}</button>
            @for (k of kindChips(); track k.id) {
              <button type="button" class="rounded-full border px-3 py-1 text-sm font-semibold transition" [class]="kind() === k.id ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'" [attr.aria-pressed]="kind() === k.id" (click)="kind.set(k.id)">{{ i18n.t(k.label) }} <span class="opacity-70">{{ k.n }}</span></button>
            }
          </div>
        </div>
      }
      <ul class="grid gap-4 md:grid-cols-2">
    @for (b of shown(); track b.code) {
      @let d = i18n.dateParts(b.date);
      @let upcoming = b.date >= today;
      <li><a [routerLink]="['/bookings', b.code]" class="flex overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
        <div class="relative flex w-20 shrink-0 sm:w-24 flex-col items-center justify-center gap-0.5 px-2 py-4 text-white" [class]="b.cancelledAt ? 'bg-slate-500' : style(b).bg">
          <span class="text-sm">{{ d.month }}</span>
          <span class="text-4xl font-extrabold leading-none">{{ d.day }}</span>
          <span class="text-xs">{{ d.year }}</span>
          <span class="absolute -end-2 -top-2 h-4 w-4 rounded-full bg-white" aria-hidden="true"></span>
          <span class="absolute -bottom-2 -end-2 h-4 w-4 rounded-full bg-white" aria-hidden="true"></span>
        </div>
        <div class="min-w-0 flex-1 border-s-2 border-dashed border-slate-200 p-3 sm:p-4">
          <div class="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
            <div class="min-w-[9rem] flex-1"><p class="text-[11px] font-bold uppercase tracking-wide" [class]="style(b).text">{{ i18n.t(style(b).label) }}</p><p class="flex items-center gap-2 font-extrabold"><app-icon [name]="icon(b)" class="h-5 w-5 shrink-0" [class]="style(b).text" /><span>{{ i18n.pick(b.title) }}</span></p></div>
            <span class="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold" [class]="b.cancelledAt ? 'bg-red-100 text-red-700' : upcoming ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'">{{ b.cancelledAt ? i18n.x('Cancelled', 'ملغى', 'Dibatalkan') : i18n.x(upcoming ? 'Upcoming' : 'Completed', upcoming ? 'قادم' : 'مكتمل') }}</span>
          </div>
          <p class="mt-1 text-xs text-slate-500">{{ b.guest.firstName }} {{ b.guest.lastName }} · {{ methodLabel(b.method) }}</p>
          <div class="mt-3 flex items-end justify-between gap-2 border-t border-slate-100 pt-3">
            <div><p class="text-[11px] text-slate-500">{{ i18n.x('Booking code', 'رقم الحجز') }}</p><p class="font-mono text-sm font-bold tracking-wide" dir="ltr">{{ b.code }}</p></div>
            <p class="text-xl font-extrabold text-brand"><bdi>{{ b.total | price }}</bdi></p>
          </div>
        </div>
      </a></li>
    } @empty {
      <p class="text-slate-500 md:col-span-2">{{ store.bookings().length ? i18n.x('No bookings match this filter.', 'لا توجد حجوزات مطابقة.', 'Tidak ada pesanan yang cocok dengan filter ini.') : ('bookings.empty' | t) }}</p>
      @if (store.bookings().length) { <button type="button" class="btn-primary w-fit" (click)="status.set('all'); kind.set('all')">{{ i18n.x('Clear filters', 'مسح التصفية', 'Hapus filter') }}</button> }
    }
  </ul>
    </div>
  `,
})
export default class Bookings {
  protected readonly hero = heroBg('1537996194471-e657df975ab4');
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(BookingStore);
  protected readonly today = isoDate();
  protected readonly recap = computed(() => {
    const c = this.store.bookings().filter((b) => b.cancelledAt);
    if (!c.length) return null;
    const rows = REASONS.map(([code, en, ar, id]) => ({ code, en, ar, id, n: c.filter((b) => (b.cancelReason?.code ?? 'none') === code).length }))
      .filter((x) => x.n).sort((a, b) => b.n - a.n).map((x) => ({ ...x, pct: (x.n / c.length) * 100 }));
    return { total: c.length, refunded: c.reduce((s, b) => s + (b.refund ?? 0), 0), rows };
  });
  protected readonly status = signal<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  protected readonly kind = signal<string>('all');
  private state = (b: Booking) => (b.cancelledAt ? 'cancelled' : b.date >= this.today ? 'upcoming' : 'completed');
  protected readonly statusChips = computed(() => {
    const all = this.store.bookings();
    return ([['all', 'All', 'الكل', 'Semua'], ['upcoming', 'Upcoming', 'قادم', 'Akan datang'], ['completed', 'Completed', 'مكتمل', 'Selesai'], ['cancelled', 'Cancelled', 'ملغى', 'Dibatalkan']] as const)
      .map(([id, en, ar, id_]) => ({ id, en, ar, id_, n: id === 'all' ? all.length : all.filter((b) => this.state(b) === id).length }));
  });
  protected readonly kindChips = computed(() => Object.entries(KINDS)
    .map(([id, k]) => ({ id, label: k.label, n: this.store.bookings().filter((b) => (b.kind ?? 'hotel') === id).length })).filter((k) => k.n));
  protected readonly shown = computed(() => this.store.bookings().filter((b) => (this.status() === 'all' || this.state(b) === this.status()) && (this.kind() === 'all' || (b.kind ?? 'hotel') === this.kind())));
  protected style = kindOf;
  protected icon = (b: Booking) => kindOf(b).icon;
  protected methodLabel(method: PaymentMethod) {
    return { card: this.i18n.x('Card', 'بطاقة'), qris: 'QRIS', ewallet: 'E-wallet', va: 'Virtual Account', installment: this.i18n.x('Installments', 'التقسيط') }[method];
  }
}
