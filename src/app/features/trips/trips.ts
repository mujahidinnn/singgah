import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../../core/models/booking.model';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { KINDS, kindOf } from '../bookings/kinds';
import { Icon, IconName } from '../../shared/components/icon';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

interface Entry { date: string; time: string; booking: Booking; title: string; note: string; icon: IconName }

@Component({
  selector: 'app-trips',
  imports: [RouterLink, Icon, TranslatePipe],
  template: `
    <section class="bg-gradient-to-br from-brand-700 to-brand-900 pb-10 pt-10 text-white">
      <div class="mx-auto max-w-4xl px-4 sm:px-6">
        <h1 class="text-3xl font-extrabold">{{ i18n.x('My trips', 'رحلاتي', 'Perjalanan Saya') }}</h1>
        <p class="mt-2 text-white/80">{{ i18n.x('Every upcoming booking in one timeline.', 'كل حجوزاتك القادمة في جدول واحد.', 'Semua pesanan yang akan datang dalam satu garis waktu.') }}</p>
      </div>
    </section>
    <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <a routerLink="/bookings" class="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"><app-icon name="chevron" class="h-4 w-4 ltr:rotate-180" />{{ 'nav.bookings' | t }}</a>
      <ol class="list-none">
      @for (g of days(); track g.date) {
        <li><section class="relative ps-8 pb-8 last:pb-0 sm:ps-10" [attr.aria-label]="i18n.date(g.date)">
          <span class="absolute start-3 top-2 h-full w-0.5 bg-slate-200 last:hidden sm:start-4" aria-hidden="true"></span>
          <span class="absolute start-0.5 top-1 grid h-6 w-6 place-items-center rounded-full bg-brand text-white sm:start-1.5" aria-hidden="true"><app-icon name="calendar" class="h-3.5 w-3.5" /></span>
          <div class="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h2 class="font-extrabold">{{ i18n.date(g.date) }}</h2>
            <span class="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand">{{ countdown(g.date) }}</span>
          </div>
          <ul class="space-y-2">
            @for (e of g.items; track $index) {
              <li>
                <a [routerLink]="['/bookings', e.booking.code]" class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md">
                  <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white" [class]="kind(e.booking).bg"><app-icon [name]="e.icon" class="h-5 w-5" /></span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[11px] font-bold uppercase tracking-wide" [class]="kind(e.booking).text">{{ i18n.t(kind(e.booking).label) }}</span>
                    <span class="block truncate font-bold">{{ e.title }}</span>
                    @if (e.note) { <span class="block truncate text-xs text-slate-500">{{ e.note }}</span> }
                  </span>
                  @if (e.time) { <span class="shrink-0 font-mono text-sm font-extrabold" dir="ltr">{{ e.time }}</span> }
                </a>
              </li>
            }
          </ul>
        </section></li>
      }
      </ol>
      @if (!days().length) {
        <div class="rounded-2xl bg-white p-8 text-center shadow-card">
          <p class="font-bold">{{ i18n.x('No upcoming trips yet.', 'لا توجد رحلات قادمة بعد.', 'Belum ada perjalanan yang akan datang.') }}</p>
          <a routerLink="/" class="btn-primary mt-4">{{ i18n.x('Plan a trip', 'خطط لرحلة', 'Rencanakan perjalanan') }}</a>
        </div>
      }
    </div>
  `,
})
export default class Trips {
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  private readonly today = isoDate();
  protected readonly kind = kindOf;
  protected readonly kinds = KINDS;

  protected readonly days = computed(() => {
    const out: Entry[] = [];
    for (const b of this.store.bookings()) {
      if (b.cancelledAt || b.date < this.today) continue;
      const d = b.detail;
      const title = this.i18n.pick(b.title);
      if (d?.flights?.length) {
        d.flights.forEach((f) => out.push({ date: f.date, time: f.departure, booking: b, title: `${f.from} → ${f.to}`, note: `${this.i18n.pick(f.airline.name)} ${f.number} · ${this.i18n.x('Gate', 'البوابة', 'Gerbang')} ${f.gate}`, icon: 'plane' }));
      } else if (d?.stay) {
        out.push({ date: d.stay.checkIn, time: '14:00', booking: b, title, note: this.i18n.x('Check-in', 'تسجيل الوصول', 'Check-in'), icon: 'bed' });
        out.push({ date: d.stay.checkOut, time: '12:00', booking: b, title, note: this.i18n.x('Check-out', 'المغادرة', 'Check-out'), icon: 'bed' });
      } else {
        out.push({ date: b.date, time: '', booking: b, title, note: '', icon: kindOf(b).icon });
      }
    }
    out.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const map = new Map<string, Entry[]>();
    for (const e of out) map.set(e.date, [...(map.get(e.date) ?? []), e]);
    return [...map].map(([date, items]) => ({ date, items }));
  });

  protected countdown(date: string): string {
    const n = Math.round((Date.parse(date) - Date.parse(this.today)) / 86_400_000);
    if (n <= 0) return this.i18n.x('Today', 'اليوم', 'Hari ini');
    if (n === 1) return this.i18n.x('Tomorrow', 'غداً', 'Besok');
    return this.i18n.x(`in ${n} days`, `بعد ${n} يوماً`, `${n} hari lagi`);
  }
}
