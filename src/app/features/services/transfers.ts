import { Component, computed, inject, signal } from '@angular/core';
import { heroBg } from '../../core/data/destinations.mock';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { Router } from '@angular/router';
import { CHARTER_HOURS, TAXI_AIRPORTS, VEHICLES, Vehicle, charterRate, transferKm, transferPrice } from '../../core/data/services.mock';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { Icon } from '../../shared/components/icon';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';

type Mode = 'to-hotel' | 'to-airport' | 'charter';
const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const CHILD_SEAT = 5;

@Component({
  selector: 'app-transfers',
  imports: [Select, DateRangePicker, Icon, CurrencyConvertPipe],
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-20 pt-8 text-white sm:pb-24 sm:pt-10" [style.background-image]="hero">
      <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ i18n.x('Airport & hotel taxi', 'تاكسي المطار والفندق', 'Taksi bandara & hotel') }}</h1>
        <p class="mt-2 text-white/80">{{ i18n.x('Fixed prices, no surprises. Pick up at the airport, ride to your hotel, or hire a driver by the hour.', 'أسعار ثابتة دون مفاجآت. استلام من المطار أو إلى الفندق أو سائق بالساعة.', 'Harga tetap, tanpa kejutan. Jemput di bandara, antar ke hotel, atau sewa sopir per jam.') }}</p>
      </div>
    </section>

    <div class="mx-auto -mt-12 max-w-[88rem] px-4 sm:-mt-16 sm:px-6 lg:px-8">
      <form class="card grid gap-4 p-4 sm:p-5 lg:grid-cols-12" (submit)="$event.preventDefault()">
        <div class="flex flex-wrap gap-2 lg:col-span-12" role="tablist">
          @for (m of modes; track m.id) {
            <button type="button" role="tab" class="rounded-full border px-4 py-2 text-sm font-bold" [attr.aria-selected]="mode() === m.id"
              [class]="mode() === m.id ? 'border-brand bg-brand text-white' : 'border-slate-200 hover:bg-brand-50'" (click)="mode.set(m.id)">{{ i18n.x(m.en, m.ar, m.id_) }}</button>
          }
        </div>

        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-4">{{ i18n.x('Airport', 'المطار', 'Bandara') }}
          <app-select [options]="airportOpts()" [value]="airport()" (valueChange)="setAirport($any($event))" />
        </label>
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-4">{{ i18n.x('Hotel', 'الفندق', 'Hotel') }}
          <app-select [options]="hotelOpts()" [value]="hotel()" (valueChange)="hotel.set($any($event))" />
        </label>
        <app-date-range-picker class="lg:col-span-2" startLabel="departure" [single]="true" [minGap]="0" [(start)]="date" />
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-2">{{ i18n.x('Pick-up time', 'وقت الاستلام', 'Jam jemput') }}
          <app-select [options]="timeOpts" [value]="time()" (valueChange)="time.set($any($event))" />
        </label>

        @if (mode() === 'charter') {
          <fieldset class="flex flex-wrap items-center gap-2 lg:col-span-8">
            <legend class="mb-1 text-xs font-semibold text-slate-500">{{ i18n.x('Hours with driver', 'ساعات مع السائق', 'Durasi dengan sopir') }}</legend>
            @for (h of hours; track h) {
              <button type="button" class="rounded-xl border px-4 py-2 text-sm font-bold" [class]="hrs() === h ? 'border-brand bg-brand-50 text-brand' : 'border-slate-200'" [attr.aria-pressed]="hrs() === h" (click)="hrs.set(h)">{{ h }} {{ i18n.x('hours', 'ساعات', 'jam') }}</button>
            }
          </fieldset>
        } @else {
          <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-4">{{ i18n.x('Flight number (optional)', 'رقم الرحلة (اختياري)', 'Nomor penerbangan (opsional)') }}
            <input class="field uppercase" maxlength="8" [value]="flight()" (input)="flight.set($any($event.target).value)" placeholder="GA 401" dir="ltr" />
          </label>
        }
        <label class="flex items-center gap-2 self-end pb-3 text-sm lg:col-span-4"><input type="checkbox" class="h-4 w-4 accent-brand" [checked]="childSeat()" (change)="childSeat.set($any($event.target).checked)" />{{ i18n.x('Child seat', 'مقعد أطفال', 'Kursi bayi/anak') }} <span class="text-slate-500">+<bdi>{{ seatFee | price }}</bdi></span></label>
      </form>

      <p class="mb-2 mt-8 text-lg font-extrabold" aria-live="polite">
        @if (mode() === 'charter') { {{ i18n.pick(hotelObj().name) }} · {{ hrs() }} {{ i18n.x('hours', 'ساعات', 'jam') }} }
        @else { {{ route() }} · {{ km() }} km }
      </p>
      <ul class="grid gap-4 pb-8">
        @for (v of vehicles; track v.id) {
          <li class="card grid gap-3 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
            <app-icon name="taxi" class="hidden h-12 w-12 rounded-xl bg-brand-50 p-2 text-brand sm:block" />
            <div>
              <h2 class="text-lg font-extrabold">{{ i18n.pick(v.name) }}</h2>
              <ul class="mt-2 flex flex-wrap gap-2 text-xs">
                <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x(v.seats + ' seats', v.seats + ' مقاعد', v.seats + ' kursi') }}</li>
                <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x(v.bags + ' bags', v.bags + ' حقائب', v.bags + ' koper') }}</li>
                <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x('A/C · Fuel & tolls included', 'تكييف · الوقود والرسوم مشمولة', 'AC · BBM & tol termasuk') }}</li>
                @if (mode() !== 'charter') { <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x('Free waiting 60 min', 'انتظار مجاني 60 دقيقة', 'Gratis tunggu 60 menit') }}</li> }
                <li class="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-800">{{ i18n.x('Free cancellation', 'إلغاء مجاني', 'Gratis pembatalan') }}</li>
              </ul>
            </div>
            <div class="text-end">
              <p class="text-2xl font-extrabold"><bdi>{{ total(v) | price }}</bdi></p>
              <p class="mb-2 text-xs text-slate-500">{{ i18n.x('total · taxes added at checkout', 'الإجمالي · الضرائب عند الدفع', 'total · pajak ditambahkan saat pembayaran') }}</p>
              <button type="button" class="btn-primary w-full sm:w-auto" (click)="select(v)">{{ i18n.x('Book', 'احجز', 'Pesan') }}</button>
            </div>
          </li>
        }
      </ul>
    </div>
  `,
})
export default class Transfers {
  protected readonly hero = heroBg('1530521954074-e64f6810b32d');
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);
  private readonly data = inject(MockDataService);
  protected readonly airports = TAXI_AIRPORTS;
  protected readonly vehicles = VEHICLES;
  protected readonly hours = CHARTER_HOURS;
  protected readonly timeOpts = opts(TIMES);
  protected readonly airportOpts = computed(() => TAXI_AIRPORTS.map((a): SelectOption => ({ value: a.code, label: this.i18n.pick(a.name) })));
  protected readonly hotelOpts = computed(() => this.hotels().map((h): SelectOption => ({ value: h.slug, label: this.i18n.pick(h.name) })));
  protected readonly seatFee = CHILD_SEAT;
  protected readonly modes: { id: Mode; en: string; ar: string; id_: string }[] = [
    { id: 'to-hotel', en: 'Airport → Hotel', ar: 'المطار ← الفندق', id_: 'Bandara → Hotel' },
    { id: 'to-airport', en: 'Hotel → Airport', ar: 'الفندق ← المطار', id_: 'Hotel → Bandara' },
    { id: 'charter', en: 'Hotel taxi by the hour', ar: 'تاكسي الفندق بالساعة', id_: 'Taksi hotel per jam' },
  ];

  protected readonly mode = signal<Mode>('to-hotel');
  protected readonly airport = signal('DPS');
  protected readonly hotel = signal(this.data.hotels.find((h) => h.city === 'bali')!.slug);
  protected readonly date = signal(isoDate(7));
  protected readonly time = signal('10:00');
  protected readonly hrs = signal<number>(8);
  protected readonly flight = signal('');
  protected readonly childSeat = signal(false);

  protected readonly hotels = computed(() => this.data.hotels.filter((h) => h.city === TAXI_AIRPORTS.find((a) => a.code === this.airport())!.city));
  protected readonly hotelObj = computed(() => this.data.hotelBySlug(this.hotel())!);
  protected readonly km = computed(() => transferKm(this.airport(), this.hotel()));
  protected readonly route = computed(() => {
    const a = TAXI_AIRPORTS.find((x) => x.code === this.airport())!.code;
    const h = this.i18n.pick(this.hotelObj().name);
    return this.mode() === 'to-airport' ? `${h} → ${a}` : `${a} → ${h}`;
  });

  protected setAirport(code: string) {
    this.airport.set(code);
    this.hotel.set(this.hotels()[0].slug);
  }

  protected total(v: Vehicle) {
    const base = this.mode() === 'charter' ? charterRate(this.hrs(), v) * this.hrs() : transferPrice(this.km(), v);
    return base + (this.childSeat() ? CHILD_SEAT : 0);
  }

  protected select(v: Vehicle) {
    const h = this.hotelObj();
    const a = TAXI_AIRPORTS.find((x) => x.code === this.airport())!;
    const charter = this.mode() === 'charter';
    const when = `${this.time()}${this.flight() ? ' · ' + this.flight().toUpperCase() : ''}`;
    const title = charter
      ? { en: `Hotel taxi, ${this.hrs()} hours`, ar: `تاكسي الفندق، ${this.hrs()} ساعات`, id: `Taksi hotel, ${this.hrs()} jam` }
      : this.mode() === 'to-hotel'
        ? { en: `Airport taxi ${a.code} → hotel`, ar: `تاكسي المطار ${a.code} ← الفندق`, id: `Taksi bandara ${a.code} → hotel` }
        : { en: `Hotel taxi → ${a.code}`, ar: `تاكسي الفندق ← ${a.code}`, id: `Taksi hotel → ${a.code}` };
    const seat = this.childSeat();
    this.store.select({
      kind: 'service', service: 'taxi', date: this.date(), units: 1, unitPrice: this.total(v),
      title,
      detail: {
        en: `${h.name.en} · ${v.name.en} · ${when}${seat ? ' · child seat' : ''}`,
        ar: `${h.name.ar} · ${v.name.ar} · ${when}${seat ? ' · مقعد أطفال' : ''}`,
        id: `${h.name.en} · ${v.name.id} · ${when}${seat ? ' · kursi anak' : ''}`,
      },
    });
    this.router.navigate(['/checkout']);
  }
}
