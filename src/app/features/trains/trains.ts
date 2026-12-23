import { Component, computed, inject, signal } from '@angular/core';
import { heroBg } from '../../core/data/destinations.mock';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { idText } from '../../core/services/id';
import { Router } from '@angular/router';
import { STATIONS, Train, TrainClass, trainsFor } from '../../core/data/mobility.mock';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { Icon } from '../../shared/components/icon';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

@Component({
  selector: 'app-trains',
  imports: [Select, DateRangePicker, Icon, CurrencyConvertPipe, DateFormatPipe],
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-20 pt-8 text-white sm:pb-24 sm:pt-10" [style.background-image]="hero">
      <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ i18n.x('Train tickets', 'تذاكر القطار') }}</h1>
        <p class="mt-2 text-white/80">{{ i18n.x('High-speed and intercity trains between Jakarta, Bandung, Yogyakarta and Surabaya, plus the Gulf and Egypt.', 'قطارات سريعة وبين المدن تربط مكة والمدينة وجدة والرياض والدمام ومصر.') }}</p>
      </div>
    </section>

    <div class="mx-auto -mt-12 sm:-mt-16 max-w-[88rem] px-4 sm:px-6 lg:px-8">
      <form class="card grid gap-4 p-4 sm:p-5 lg:grid-cols-12" (submit)="$event.preventDefault(); search()">
        <div class="grid grid-cols-1 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:col-span-5">
          <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('From', 'من') }}
            <app-select [options]="stationOpts()" [value]="from()" (valueChange)="from.set($any($event))" />
          </label>
          <button type="button" class="grid h-10 w-10 shrink-0 place-items-center justify-self-center rounded-full rotate-90 sm:mb-1 sm:rotate-0 border border-slate-200 text-brand hover:bg-brand-50" [attr.aria-label]="i18n.x('Swap stations', 'تبديل المحطتين')" (click)="swap()"><app-icon name="swap" class="h-5 w-5" /></button>
          <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('To', 'إلى') }}
            <app-select [options]="stationOpts()" [value]="to()" (valueChange)="to.set($any($event))" />
          </label>
        </div>
        <app-date-range-picker class="lg:col-span-3" startLabel="departure" [single]="true" [minGap]="0" [(start)]="date" />
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-2">{{ i18n.x('Passengers', 'المسافرون') }}
          <app-select [options]="countOpts" [value]="passengers()" (valueChange)="passengers.set(+$any($event))" />
        </label>
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-2">{{ i18n.x('Class', 'الدرجة') }}
          <app-select [options]="classOpts()" [value]="cls()" (valueChange)="cls.set($any($event))" />
        </label>
        @if (error()) { <p class="text-sm font-bold text-red-600 lg:col-span-12" role="alert">{{ error() }}</p> }
        <button class="btn-primary lg:col-span-12 lg:justify-self-end lg:px-12">{{ i18n.x('Search trains', 'ابحث عن قطارات') }}</button>
      </form>

      @if (query(); as q) {
        <h2 class="mb-4 mt-8 text-lg font-extrabold" aria-live="polite">
          {{ name(q.from) }} {{ i18n.dir() === 'rtl' ? '←' : '→' }} {{ name(q.to) }} · <bdi>{{ q.date | fdate }}</bdi>
        </h2>
        @if (trains().length) {
          <ul class="grid grid-cols-1 gap-3 pb-4">
            @for (t of trains(); track t.id) {
              <li class="card grid min-w-0 grid-cols-1 gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <div class="flex min-w-0 items-center gap-4">
                  <app-icon name="train" class="hidden h-10 w-10 shrink-0 text-brand sm:block" />
                  <div class="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-3">
                    <div><p class="text-xl font-extrabold">{{ t.departure }}</p><p class="text-xs text-slate-500">{{ name(t.from) }}</p></div>
                    <div class="text-center text-xs text-slate-500"><div class="h-px bg-slate-300"></div>{{ duration(t.durationMin) }}</div>
                    <div class="text-end"><p class="text-xl font-extrabold">{{ t.arrival }}</p><p class="text-xs text-slate-500">{{ name(t.to) }}</p></div>
                  </div>
                </div>
                <div class="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p class="text-xs text-slate-500" dir="ltr">{{ t.operator }} · {{ t.number }}</p>
                  <p class="text-xl font-extrabold"><bdi>{{ t.price | price }}</bdi><span class="text-xs font-normal text-slate-500"> / {{ i18n.x('ticket', 'تذكرة') }}</span></p>
                  <button type="button" class="btn-primary" (click)="select(t)">{{ i18n.x('Book', 'احجز') }}</button>
                </div>
              </li>
            }
          </ul>
        } @else {
          <p class="card p-4 sm:p-6 text-center text-slate-600">{{ i18n.x('No trains run between these stations. Try Jakarta – Bandung, Jakarta – Yogyakarta or Makkah – Jeddah.', 'لا توجد قطارات بين هاتين المحطتين. جرّب مكة – جدة أو الرياض – الدمام أو القاهرة – الإسكندرية.') }}</p>
        }
      }
    </div>
  `,
})
export default class Trains {
  protected readonly hero = heroBg('1596402184320-417e7178b2cd');
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);
  protected readonly stations = STATIONS;
  protected readonly counts = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  protected readonly countOpts = opts(this.counts);
  protected readonly stationOpts = computed(() => STATIONS.map((s): SelectOption => ({ value: s.id, label: this.i18n.pick(s.name) })));
  protected readonly classOpts = computed(() => [{ value: 'economy', label: this.i18n.x('Economy', 'السياحية') }, { value: 'business', label: this.i18n.x('Business', 'الأعمال') }]);
  protected readonly from = signal('jakarta');
  protected readonly to = signal('bandung');
  protected readonly date = signal(isoDate(7));
  protected readonly passengers = signal(1);
  protected readonly cls = signal<TrainClass>('economy');
  protected readonly error = signal('');
  protected readonly query = signal<{ from: string; to: string; date: string; passengers: number; cls: TrainClass } | null>(null);

  constructor() { this.search(); }

  protected readonly trains = computed(() => {
    const q = this.query();
    return q ? trainsFor(q.from, q.to, q.cls) : [];
  });

  protected name = (id: string) => this.i18n.pick(STATIONS.find((s) => s.id === id)!.name);
  protected duration = (min: number) => this.i18n.x(`${Math.floor(min / 60)}h ${min % 60}m`, `${Math.floor(min / 60)}س ${min % 60}د`, `${Math.floor(min / 60)}j ${min % 60}m`);

  protected swap() {
    const [a, b] = [this.from(), this.to()];
    this.from.set(b);
    this.to.set(a);
  }

  protected search() {
    this.error.set(this.from() === this.to() ? this.i18n.x('Choose two different stations.', 'اختر محطتين مختلفتين.') : '');
    if (this.error()) return;
    this.query.set({ from: this.from(), to: this.to(), date: this.date(), passengers: this.passengers(), cls: this.cls() });
  }

  protected select(t: Train) {
    const q = this.query()!;
    const cls = q.cls === 'business' ? { en: 'Business', ar: 'الأعمال' } : { en: 'Economy', ar: 'السياحية' };
    const stn = (id: string) => STATIONS.find((s) => s.id === id)!.name;
    this.store.select({
      kind: 'service', service: 'train', date: q.date, units: q.passengers, unitPrice: t.price,
      title: { en: `${stn(t.from).en} → ${stn(t.to).en}`, ar: `${stn(t.from).ar} ← ${stn(t.to).ar}`, id: `${idText(stn(t.from).en)} → ${idText(stn(t.to).en)}` },
      detail: { en: `${t.operator} ${t.number} · ${t.departure} – ${t.arrival} · ${cls.en}`, ar: `${t.operator} ${t.number} · ${t.departure} – ${t.arrival} · ${cls.ar}`, id: `${t.operator} ${t.number} · ${t.departure} – ${t.arrival} · ${idText(cls.en)}` },
    });
    this.router.navigate(['/checkout']);
  }
}
