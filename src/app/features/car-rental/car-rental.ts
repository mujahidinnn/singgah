import { Component, computed, inject, signal } from '@angular/core';
import { heroBg } from '../../core/data/destinations.mock';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { idText } from '../../core/services/id';
import { Router } from '@angular/router';
import { Car, CarCategory, CAR_LOCATIONS, carsFor } from '../../core/data/mobility.mock';
import { BookingStore, addDays, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';

const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const YOUNG_DRIVER_FEE = 30;

@Component({
  selector: 'app-car-rental',
  imports: [Select, DateRangePicker, CurrencyConvertPipe],
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-20 pt-8 text-white sm:pb-24 sm:pt-10" [style.background-image]="hero">
      <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ i18n.x('Car rental', 'تأجير السيارات') }}</h1>
        <p class="mt-2 text-white/80">{{ i18n.x('Pick up and return at the airport or in the city. Free cancellation on most cars.', 'استلم وسلّم في المطار أو داخل المدينة. إلغاء مجاني لمعظم السيارات.') }}</p>
      </div>
    </section>

    <div class="mx-auto -mt-12 sm:-mt-16 max-w-[88rem] px-4 sm:px-6 lg:px-8">
      <form class="card grid gap-4 p-4 sm:p-5 lg:grid-cols-12" (submit)="$event.preventDefault(); search()">
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-4">{{ i18n.x('Pick-up location', 'مكان الاستلام') }}
          <app-select [options]="locationOpts()" [value]="pickup()" (valueChange)="pickup.set($any($event))" />
        </label>
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-4" [class.opacity-50]="!otherDrop()">{{ i18n.x('Return location', 'مكان التسليم') }}
          <app-select [disabled]="!otherDrop()" [options]="locationOpts()" [value]="otherDrop() ? dropoff() : pickup()" (valueChange)="dropoff.set($any($event))" />
        </label>
        <label class="flex items-end gap-2 pb-3 text-sm font-semibold lg:col-span-4">
          <input type="checkbox" class="h-5 w-5 accent-brand" [checked]="otherDrop()" (change)="otherDrop.set($any($event.target).checked)" />
          {{ i18n.x('Return to a different location', 'التسليم في مكان مختلف') }}
        </label>

        <app-date-range-picker class="lg:col-span-6" startLabel="car.pickup" endLabel="car.return" [minGap]="1" [showNights]="true" [(start)]="from" [(end)]="to" />
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-2">{{ i18n.x('Pick-up time', 'وقت الاستلام') }}
          <app-select [options]="timeOpts" [value]="pickupTime()" (valueChange)="pickupTime.set($any($event))" />
        </label>
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-2">{{ i18n.x('Return time', 'وقت التسليم') }}
          <app-select [options]="timeOpts" [value]="returnTime()" (valueChange)="returnTime.set($any($event))" />
        </label>
        <label class="grid gap-1 text-xs font-semibold text-slate-500 lg:col-span-2">{{ i18n.x('Driver age', 'عمر السائق') }}
          <app-select [options]="ageOpts" [value]="age()" (valueChange)="age.set(+$any($event))" />
        </label>
        <button class="btn-primary lg:col-span-12 lg:justify-self-end lg:px-12">{{ i18n.x('Search cars', 'ابحث عن سيارات') }}</button>
      </form>

      @if (query(); as q) {
        <div class="mt-8 flex flex-wrap items-center gap-2">
          <h2 class="me-auto text-lg font-extrabold" aria-live="polite">{{ i18n.x(cars().length + ' cars · ' + q.days + (q.days === 1 ? ' day' : ' days'), cars().length + ' سيارة · ' + q.days + ' أيام', cars().length + ' mobil · ' + q.days + ' hari') }}</h2>
          <div class="flex flex-wrap gap-1 rounded-xl bg-white p-1" role="group" [attr.aria-label]="i18n.x('Car type', 'نوع السيارة')">
            @for (c of categories; track c.id) {
              <button type="button" class="rounded-lg px-3 py-2 text-sm font-semibold" [class]="category() === c.id ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100'"
                [attr.aria-pressed]="category() === c.id" (click)="category.set(c.id)">{{ i18n.x(c.en, c.ar) }}</button>
            }
          </div>
          <app-select variant="compact" class="w-52" [label]="i18n.x('Sort', 'ترتيب')" [options]="sortOpts()" [value]="sort()" (valueChange)="sort.set($any($event))" />
        </div>

        <ul class="mt-4 grid gap-4 pb-4">
          @for (car of cars(); track car.id) {
            <li class="card grid gap-4 p-4 md:grid-cols-[10rem_1fr_auto] md:items-center">
              <img [src]="car.image" [alt]="i18n.pick(car.name)" [title]="car.credit" loading="lazy" referrerpolicy="no-referrer" class="h-32 w-full rounded-xl bg-slate-100 object-cover md:h-28" />
              <div>
                <h3 class="text-lg font-extrabold">{{ i18n.pick(car.name) }}</h3>
                <p class="text-sm text-slate-500">{{ i18n.x(label(car.category).en, label(car.category).ar) }} · {{ car.supplier }}</p>
                <ul class="mt-2 flex flex-wrap gap-2 text-xs">
                  <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x(car.seats + ' seats', car.seats + ' مقاعد') }}</li>
                  <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x(car.bags + ' bags', car.bags + ' حقائب') }}</li>
                  <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x(car.doors + ' doors', car.doors + ' أبواب') }}</li>
                  <li class="rounded-full bg-slate-100 px-3 py-1">{{ car.automatic ? i18n.x('Automatic', 'أوتوماتيك') : i18n.x('Manual', 'يدوي') }}</li>
                  <li class="rounded-full bg-slate-100 px-3 py-1">{{ i18n.x('A/C · Unlimited km', 'تكييف · كيلومترات مفتوحة') }}</li>
                </ul>
                <p class="mt-2 text-sm font-bold" [class]="car.freeCancellation ? 'text-success' : 'text-slate-500'">{{ car.freeCancellation ? i18n.x('Free cancellation', 'إلغاء مجاني') : i18n.x('Non-refundable', 'غير قابل للاسترداد') }}</p>
              </div>
              <div class="text-end">
                <p class="text-xs text-slate-500">{{ i18n.x('per day', 'لليوم') }} <bdi>{{ daily(car) | price }}</bdi></p>
                <p class="text-2xl font-extrabold"><bdi>{{ daily(car) * q.days | price }}</bdi></p>
                <p class="mb-2 text-xs text-slate-500">{{ i18n.x('total · taxes added at checkout', 'الإجمالي · الضرائب عند الدفع') }}</p>
                <button type="button" class="btn-primary w-full md:w-auto" (click)="select(car, q.days)">{{ i18n.x('Book', 'احجز') }}</button>
              </div>
            </li>
          }
        </ul>
        <p class="pb-6 text-xs text-slate-500">{{ i18n.x('Photos: Wikimedia Commons —', 'الصور: ويكيميديا كومنز —') }} {{ credits() }}</p>
      }
    </div>
  `,
})
export default class CarRental {
  protected readonly hero = heroBg('1469854523086-cc02fe5d8800');
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);
  protected readonly locations = CAR_LOCATIONS;
  protected readonly times = TIMES;
  protected readonly timeOpts = opts(TIMES);
  protected readonly ageOpts = opts(Array.from({ length: 51 }, (_, i) => 20 + i));
  protected readonly locationOpts = computed(() => CAR_LOCATIONS.map((l): SelectOption => ({ value: l.id, label: this.i18n.pick(l.name) })));
  protected readonly sortOpts = computed(() => [{ value: 'price', label: this.i18n.x('Price (low to high)', 'السعر (الأقل أولاً)') }, { value: 'seats', label: this.i18n.x('Most seats', 'الأكثر مقاعد') }]);
  protected readonly ages = Array.from({ length: 51 }, (_, i) => 20 + i);
  protected readonly categories: { id: CarCategory | 'all'; en: string; ar: string }[] = [
    { id: 'all', en: 'All', ar: 'الكل' }, { id: 'economy', en: 'Economy', ar: 'اقتصادية' }, { id: 'compact', en: 'Compact', ar: 'متوسطة' },
    { id: 'suv', en: 'SUV', ar: 'دفع رباعي' }, { id: 'luxury', en: 'Luxury', ar: 'فاخرة' }, { id: 'van', en: 'Van', ar: 'عائلية' },
  ];

  protected readonly pickup = signal('cgk');
  protected readonly dropoff = signal('cgk');
  protected readonly otherDrop = signal(false);
  protected readonly from = signal(isoDate(7));
  protected readonly to = signal(isoDate(10));
  protected readonly pickupTime = signal('10:00');
  protected readonly returnTime = signal('10:00');
  protected readonly age = signal(30);
  protected readonly category = signal<CarCategory | 'all'>('all');
  protected readonly sort = signal<'price' | 'seats'>('price');
  protected readonly query = signal<{ pickup: string; dropoff: string; from: string; to: string; days: number; age: number } | null>(null);

  constructor() { this.search(); }

  protected search() {
    const days = Math.max(1, Math.round((Date.parse(this.to()) - Date.parse(this.from())) / 86_400_000));
    this.query.set({ pickup: this.pickup(), dropoff: this.otherDrop() ? this.dropoff() : this.pickup(), from: this.from(), to: addDays(this.from(), days), days, age: this.age() });
  }

  protected readonly cars = computed(() => {
    const q = this.query();
    if (!q) return [];
    const list = carsFor(q.pickup).filter((c) => this.category() === 'all' || c.category === this.category());
    return list.sort(this.sort() === 'seats' ? (a, b) => b.seats - a.seats || a.pricePerDay - b.pricePerDay : (a, b) => this.daily(a) - this.daily(b));
  });

  protected readonly credits = computed(() => this.cars().map((c) => `${this.i18n.pick(c.name).replace(/ (or|أو) .*$/, '')}: ${c.credit}`).join('; '));
  protected daily = (car: Car) => car.pricePerDay + ((this.query()?.age ?? 30) < 25 ? YOUNG_DRIVER_FEE : 0);
  protected label = (category: CarCategory) => this.categories.find((c) => c.id === category)!;

  protected select(car: Car, days: number) {
    const q = this.query()!;
    const place = (id: string) => CAR_LOCATIONS.find((l) => l.id === id)!.name;
    this.store.select({
      kind: 'service', service: 'car', title: car.name, date: q.from, units: days, unitPrice: this.daily(car),
      detail: { en: `${q.pickup === q.dropoff ? place(q.pickup).en : place(q.pickup).en + ' → ' + place(q.dropoff).en} · ${this.i18n.dateRange(q.from, q.to, 'en')} (${this.pickupTime()})`, ar: `${q.pickup === q.dropoff ? place(q.pickup).ar : place(q.pickup).ar + ' ← ' + place(q.dropoff).ar} · ${this.i18n.dateRange(q.from, q.to, 'ar')} (${this.pickupTime()})`, id: `${q.pickup === q.dropoff ? idText(place(q.pickup).en) : idText(place(q.pickup).en) + ' → ' + idText(place(q.dropoff).en)} · ${this.i18n.dateRange(q.from, q.to, 'id')} (${this.pickupTime()})` },
    });
    this.router.navigate(['/checkout']);
  }
}
