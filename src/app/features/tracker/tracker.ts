import { NgTemplateOutlet } from '@angular/common';
import { heroBg } from '../../core/data/destinations.mock';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { Component, computed, inject, signal } from '@angular/core';
import { Flight } from '../../core/models/flight.model';
import { AIRPORTS, flightsFor } from '../../core/data/flights.mock';
import { isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

type Status = 'on-time' | 'delayed' | 'cancelled' | 'in-air' | 'boarding' | 'landed';
interface Tracked { flight: Flight; date: string; status: Status; delay: number }

const STATUS: Record<Status, { code: string; en: string; ar: string; tone: string; hint: { en: string; ar: string } }> = {
  'on-time': { code: 'ON', en: 'On time', ar: 'في الموعد', tone: 'bg-emerald-100 text-emerald-800', hint: { en: 'Scheduled and expected to depart as planned.', ar: 'مجدولة ومن المتوقع أن تقلع كما هو مخطط.' } },
  delayed: { code: 'DLY', en: 'Delayed', ar: 'متأخرة', tone: 'bg-amber-100 text-amber-800', hint: { en: 'Departure is later than scheduled.', ar: 'موعد الإقلاع بعد الموعد المحدد.' } },
  cancelled: { code: 'CNX', en: 'Cancelled', ar: 'ملغاة', tone: 'bg-red-100 text-red-700', hint: { en: 'The airline cancelled this flight.', ar: 'ألغت شركة الطيران هذه الرحلة.' } },
  'in-air': { code: 'AIR', en: 'In air', ar: 'في الجو', tone: 'bg-sky-100 text-sky-800', hint: { en: 'Departed and currently flying.', ar: 'أقلعت وهي الآن في الجو.' } },
  boarding: { code: 'BRD', en: 'Boarding', ar: 'الصعود إلى الطائرة', tone: 'bg-violet-100 text-violet-800', hint: { en: 'Passengers are boarding at the gate.', ar: 'الركاب يصعدون إلى الطائرة عند البوابة.' } },
  landed: { code: 'LND', en: 'Landed', ar: 'هبطت', tone: 'bg-slate-200 text-slate-700', hint: { en: 'Arrived at the destination airport.', ar: 'وصلت إلى مطار الوجهة.' } },
};
const ORDER = Object.keys(STATUS) as Status[];

const hash = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
const track = (flight: Flight, date: string): Tracked => {
  const h = hash(flight.id + date);
  const status: Status = h % 10 < 4 ? 'on-time' : ORDER[h % ORDER.length];
  return { flight, date, status, delay: status === 'delayed' ? 15 + (h % 9) * 10 : 0 };
};

const ALL: Flight[] = AIRPORTS.flatMap((a) => AIRPORTS.flatMap((b) => flightsFor(a.code, b.code, 'economy')));
const addMinutes = (hhmm: string, min: number) => {
  const total = (+hhmm.slice(0, 2) * 60 + +hhmm.slice(3) + min) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

@Component({
  selector: 'app-tracker',
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-20 pt-8 text-white sm:pb-24 sm:pt-10" [style.background-image]="hero">
      <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ i18n.x('Track any flight', 'تتبّع أي رحلة') }}</h1>
        <p class="mt-2 text-white/80">{{ i18n.x('Gate changes, delays and arrival updates.', 'تغييرات البوابات والتأخيرات وتحديثات الوصول.') }}</p>
      </div>
    </section>

    <div class="mx-auto -mt-12 sm:-mt-16 max-w-[88rem] px-4 sm:px-6 lg:px-8">

      <div class="card p-4 sm:p-5">
        <div role="tablist" class="mb-4 flex gap-1 border-b border-slate-200">
          @for (t of tabs; track t.id) {
            <button type="button" role="tab" class="border-b-4 px-4 py-2 text-sm font-bold" [attr.aria-selected]="mode() === t.id"
              [class]="mode() === t.id ? 'border-brand text-brand' : 'border-transparent text-slate-500'" (click)="mode.set(t.id); result.set(null); list.set([]); error.set('')">{{ i18n.x(t.en, t.ar) }}</button>
          }
        </div>
        <form class="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end" (submit)="$event.preventDefault(); lookup()">
          @if (mode() === 'number') {
            <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('Flight number', 'رقم الرحلة') }}
              <input class="field uppercase" dir="ltr" [value]="number()" [placeholder]="sample" (input)="number.set($any($event.target).value)" />
            </label>
          } @else {
            <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('From', 'من') }}
              <app-select [options]="airportOpts()" [value]="from()" (valueChange)="from.set($any($event))" />
            </label>
          }
          @if (mode() === 'route') {
            <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('To', 'إلى') }}
              <app-select [options]="airportOpts()" [value]="to()" (valueChange)="to.set($any($event))" />
            </label>
          }
          <app-date-range-picker startLabel="tracker.date" [single]="true" [minGap]="0" [(start)]="date" />
          <button class="btn-primary px-10">{{ i18n.x('Track', 'تتبّع') }}</button>
        </form>
        @if (error()) { <p class="mt-3 text-sm font-bold text-red-600" role="alert">{{ error() }}</p> }
      </div>

      @if (result(); as r) { <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: r }" /> }
      @for (r of list(); track r.flight.id) { <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: r }" /> }

      <ng-template #card let-r>
        <article class="card mt-4 p-4 sm:p-5">
          <header class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-extrabold"><bdi>{{ r.flight.number }}</bdi> · {{ i18n.pick(r.flight.airline.name) }}</h2>
            <span class="rounded-full px-3 py-1 text-sm font-bold" [class]="info(r.status).tone">{{ i18n.x(info(r.status).en, info(r.status).ar) }}{{ r.delay ? ' +' + r.delay + 'm' : '' }}</span>
          </header>
          <div class="mt-4 grid grid-cols-[auto_1fr_auto] items-center gap-4" dir="ltr">
            <div><p class="text-2xl font-extrabold">{{ r.flight.from }}</p><p class="text-sm">{{ r.flight.departure }}{{ r.delay ? ' → ' + shift(r.flight.departure, r.delay) : '' }}</p></div>
            <div class="relative h-2 rounded-full bg-slate-200" role="progressbar" [attr.aria-valuenow]="progress(r.status)" aria-valuemin="0" aria-valuemax="100">
              <div class="h-full rounded-full bg-brand" [style.width.%]="progress(r.status)"></div>
            </div>
            <div class="text-end"><p class="text-2xl font-extrabold">{{ r.flight.to }}</p><p class="text-sm">{{ r.flight.arrival }}</p></div>
          </div>
          <p class="mt-3 text-xs text-slate-500">{{ r.date | fdate }} · {{ i18n.x('Terminal', 'صالة') }} {{ 1 + (r.flight.number.length % 3) }} · {{ i18n.x('Gate', 'بوابة') }} {{ 'ABC'[r.flight.number.length % 3] }}{{ 1 + (+r.flight.number.slice(2) % 24) }}</p>
        </article>
      </ng-template>

      <div class="mt-10 grid gap-6 md:grid-cols-2">
        @for (box of boards(); track box.key) {
          <section class="card p-4 sm:p-5">
            <h2 class="mb-3 flex items-center justify-between text-lg font-extrabold">{{ i18n.x(box.en, box.ar) }}<span class="rounded-full bg-slate-100 px-2 text-sm">{{ box.items.length }}</span></h2>
            <ul class="divide-y divide-slate-100 text-sm">
              @for (t of box.items; track t.flight.id) {
                <li class="flex items-center justify-between gap-2 py-2" dir="ltr">
                  <span class="font-bold">{{ t.flight.number }}</span>
                  <span class="text-slate-500">{{ t.flight.from }} → {{ t.flight.to }}</span>
                  <span class="rounded-full px-2 py-0.5 text-xs font-bold" [class]="info(t.status).tone">{{ t.status === 'delayed' ? '+' + t.delay + 'm' : info(t.status).code }}</span>
                </li>
              }
            </ul>
          </section>
        }
      </div>

      <section class="mt-10">
        <h2 class="mb-3 text-lg font-extrabold">{{ i18n.x('Most tracked routes', 'أكثر المسارات تتبعاً') }}</h2>
        <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          @for (r of popular; track r.from + r.to) {
            <li><button type="button" class="card w-full p-4 text-start hover:shadow-lg" (click)="openRoute(r.from, r.to)">
              <strong class="block" dir="ltr">{{ r.from }} → {{ r.to }}</strong>
              <span class="text-sm text-slate-500">{{ name(r.from) }} {{ i18n.dir() === 'rtl' ? '←' : '→' }} {{ name(r.to) }}</span>
              <span class="mt-1 block text-xs text-slate-500">{{ i18n.x(r.perDay + ' flights / day', r.perDay + ' رحلة يومياً', r.perDay + ' penerbangan / hari') }}</span>
            </button></li>
          }
        </ul>
      </section>

      <section class="mt-10 pb-4">
        <h2 class="mb-3 text-lg font-extrabold">{{ i18n.x('How to read flight status', 'كيف تقرأ حالة الرحلة') }}</h2>
        <dl class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          @for (s of order; track s) {
            <div class="card flex items-start gap-3 p-4">
              <dt class="shrink-0 rounded-full px-3 py-1 text-xs font-bold" [class]="info(s).tone">{{ info(s).code }}</dt>
              <dd><strong class="block text-sm">{{ i18n.x(info(s).en, info(s).ar) }}</strong><span class="text-xs text-slate-500">{{ i18n.pick(info(s).hint) }}</span></dd>
            </div>
          }
        </dl>
        <p class="mt-4 text-sm text-slate-600">{{ i18n.x('The progress bar runs from departure to arrival; the filled part shows how far along the flight is.', 'يمتد شريط التقدم من الإقلاع إلى الوصول؛ والجزء الممتلئ يوضح مدى تقدم الرحلة.') }}</p>
      </section>
    </div>
  `,
  imports: [Select, NgTemplateOutlet, DateFormatPipe, DateRangePicker],
})
export default class Tracker {
  protected readonly hero = heroBg('1436491865332-7a61a109cc05');
  protected readonly i18n = inject(I18nService);
  protected readonly airports = AIRPORTS;
  protected readonly airportOpts = computed(() => AIRPORTS.map((a): SelectOption => ({ value: a.code, label: `${this.i18n.pick(a.city)} (${a.code})` })));
  protected readonly order = ORDER;
  protected readonly sample = ALL[0]?.number ?? 'SV123';
  protected readonly tabs = [{ id: 'number', en: 'Flight number', ar: 'رقم الرحلة' }, { id: 'route', en: 'Route', ar: 'المسار' }] as const;
  protected readonly mode = signal<'number' | 'route'>('number');
  protected readonly number = signal('');
  protected readonly from = signal('CGK');
  protected readonly to = signal('DPS');
  protected readonly date = signal(isoDate());
  protected readonly error = signal('');
  protected readonly result = signal<Tracked | null>(null);
  protected readonly list = signal<Tracked[]>([]);

  protected readonly boards = computed(() => {
    const today = isoDate();
    const all = ALL.map((f) => track(f, today));
    return [
      { key: 'cancelled', en: 'Cancelled flights', ar: 'الرحلات الملغاة', items: all.filter((t) => t.status === 'cancelled').slice(0, 4) },
      { key: 'delayed', en: 'Delayed flights', ar: 'الرحلات المتأخرة', items: all.filter((t) => t.status === 'delayed').slice(0, 4) },
    ];
  });
  protected readonly popular = AIRPORTS.flatMap((a) => AIRPORTS.filter((b) => a.code < b.code).map((b) => ({
    from: a.code, to: b.code, perDay: flightsFor(a.code, b.code, 'economy').length * 2,
  }))).slice(0, 4);

  protected info = (s: Status) => STATUS[s];
  protected shift = addMinutes;
  protected progress = (s: Status) => ({ 'on-time': 0, delayed: 0, cancelled: 0, boarding: 8, 'in-air': 55, landed: 100 })[s];
  protected name = (code: string) => this.i18n.pick(AIRPORTS.find((a) => a.code === code)!.city);

  protected lookup() {
    this.error.set('');
    this.result.set(null);
    this.list.set([]);
    if (this.mode() === 'number') {
      const code = this.number().replace(/\s/g, '').toUpperCase();
      const flight = ALL.find((f) => f.number === code);
      if (!flight) { this.error.set(this.i18n.x(`No flight found for "${code || '…'}". Try ${this.sample}.`, `لم يتم العثور على رحلة "${code || '…'}". جرّب ${this.sample}.`, `Penerbangan "${code || '…'}" tidak ditemukan. Coba ${this.sample}.`)); return; }
      this.result.set(track(flight, this.date()));
    } else {
      const flights = flightsFor(this.from(), this.to(), 'economy');
      if (!flights.length) { this.error.set(this.i18n.x('Choose two different airports.', 'اختر مطارين مختلفين.')); return; }
      this.list.set(flights.map((f) => track(f, this.date())));
    }
  }

  protected openRoute(from: string, to: string) {
    this.mode.set('route');
    this.from.set(from);
    this.to.set(to);
    this.lookup();
  }
}
