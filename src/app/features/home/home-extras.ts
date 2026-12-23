import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CityId, Hotel, Localized } from '../../core/models/hotel.model';
import { thumb } from '../../core/data/destinations.mock';
import { BookingStore, isoDate, lowestPrice } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { HotelMap } from '../../shared/components/hotel-map';
import { Rail } from '../../shared/directives/rail.directive';
import { Icon } from '../../shared/components/icon';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

const CITY_OF: Record<string, CityId> = { CGK: 'jakarta', DPS: 'bali', YIA: 'yogyakarta', BDO: 'bandung', LOP: 'lombok', LBJ: 'labuan-bajo', RUH: 'riyadh', JED: 'jeddah', DXB: 'dubai', CAI: 'cairo', IST: 'istanbul' };

@Component({
  selector: 'app-flight-deals',
  imports: [TranslatePipe, CurrencyConvertPipe],
  host: { class: 'mt-10 block sm:mt-14' },
  template: `
    <div class="mb-3 flex flex-wrap items-baseline gap-x-3">
      <h2 class="text-2xl font-extrabold text-brand">{{ 'deals.title' | t }}</h2>
      <p class="text-sm text-slate-500">{{ 'deals.text' | t }}</p>
    </div>
    <ul class="card grid grid-cols-1 overflow-hidden md:grid-cols-2 md:gap-x-px md:bg-slate-100">
      @for (deal of deals(); track deal.from + deal.to) {
        <li class="min-w-0 bg-white">
          <button type="button" class="group flex w-full items-center gap-3 px-4 py-4 text-start sm:gap-5 sm:px-5 transition hover:bg-brand-50" (click)="open(deal.from, deal.to)">
            <img [src]="deal.image" alt="" loading="lazy" class="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-28" />
            <span class="min-w-0 flex-1">
              <strong class="block text-base sm:text-lg">{{ deal.route }}</strong>
              <span class="text-sm text-slate-500">{{ deal.city }}, {{ deal.country }}</span>
            </span>
            <span class="text-end">
              <span class="block text-xs text-slate-500">{{ 'startingFrom' | t }}</span>
              <strong class="text-xl text-brand sm:text-2xl"><bdi>{{ deal.price | price }}</bdi></strong>
            </span>
          </button>
        </li>
      }
    </ul>
  `,
})
export class FlightDeals {
  private readonly data = inject(MockDataService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly routes: [string, string][] = [['CGK', 'DPS'], ['CGK', 'YIA'], ['DPS', 'LOP'], ['CGK', 'LBJ']];

  protected readonly deals = computed(() => {
    const name = (code: string) => this.i18n.pick(this.data.airports.find((a) => a.code === code)!.city);
    return this.routes.map(([from, to]) => {
      const dest = this.data.destinations.find((d) => d.id === CITY_OF[to])!;
      return {
        from, to, image: dest.image, city: this.i18n.pick(dest.name), country: this.i18n.pick(dest.country),
        route: `${name(from)} ${this.i18n.dir() === 'rtl' ? '←' : '→'} ${name(to)}`,
        price: Math.min(...this.data.flightsFor(from, to, 'economy').map((f) => f.price)),
      };
    });
  });

  protected open(from: string, to: string) {
    this.store.flightSearch.update((s) => ({ ...s, tripType: 'one-way', legs: [{ from, to, date: s.legs[0]?.date ?? isoDate(7) }] }));
    this.router.navigate(['/flights/search']);
  }
}

@Component({
  selector: 'app-featured-hotels',
  imports: [RouterLink, HotelMap, TranslatePipe, CurrencyConvertPipe],
  host: { class: 'mt-10 block sm:mt-14' },
  template: `
    <h2 class="text-2xl font-extrabold text-brand">{{ 'featured.title' | t }}</h2>
    <p class="mb-4 text-sm text-slate-500">{{ 'featured.text' | t }}</p>
    <div role="tablist" class="flex gap-1 overflow-x-auto border-b border-slate-200 [scrollbar-width:none]">
      @for (c of data.destinations; track c.id) {
        <button type="button" role="tab" [attr.aria-selected]="city() === c.id" class="shrink-0 border-b-2 px-4 py-3 text-sm font-bold"
          [class]="city() === c.id ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-slate-900'" (click)="city.set(c.id)">
          {{ i18n.pick(c.name) }}<span class="block text-xs font-normal">{{ 'properties' | t: { n: c.propertyCount } }}</span>
        </button>
      }
    </div>
    <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1fr]">
      <ul class="grid min-w-0 grid-cols-1 gap-3">
        @for (h of hotels(); track h.id) {
          <li>
            <a [routerLink]="['/hotels', h.slug]" class="card flex overflow-hidden hover:shadow-lg">
              <img [src]="thumb(h.images[0], 400)" alt="" loading="lazy" decoding="async" class="h-32 w-32 shrink-0 object-cover sm:w-44" />
              <span class="flex min-w-0 flex-1 flex-col justify-between p-3">
                <strong class="truncate text-lg">{{ i18n.pick(h.name) }}</strong>
                <span class="text-sm text-amber-500" aria-hidden="true">{{ '★'.repeat(h.stars) }}</span>
                <span class="text-end"><span class="block text-xs text-slate-500">{{ 'startingFrom' | t }}</span><strong class="text-2xl leading-tight text-brand"><bdi>{{ lowest(h) | price }}</bdi></strong></span>
              </span>
            </a>
          </li>
        }
      </ul>
      <app-hotel-map class="min-h-72" [pins]="pins()" (picked)="router.navigate(['/hotels', $event.slug])" />
    </div>
  `,
})
export class FeaturedHotels {
  protected readonly i18n = inject(I18nService);
  protected readonly thumb = thumb;
  protected readonly data = inject(MockDataService);
  protected readonly city = signal<CityId>('bali');
  protected readonly hotels = computed(() => this.data.hotels.filter((h) => h.city === this.city()).slice(0, 3));
  protected readonly lowest = (h: Hotel) => lowestPrice(h);
  protected readonly router = inject(Router);
  protected readonly pins = computed(() => this.hotels().map((hotel) => ({ hotel, label: `${hotel.stars}★ ${this.i18n.pick(hotel.name).split(' ')[0]}` })));
}

interface Review { name: string; text: Localized; date: Localized }
const REVIEWS: Review[] = [
  { name: 'Rina', text: { en: 'My booking issue was handled professionally by the support team. Thank you!', ar: 'تعامل فريق الدعم باحترافية مع مشكلة حجزي. شكراً لكم!' }, date: { en: 'June 2026', ar: 'يونيو 2026' } },
  { name: 'Budi', text: { en: 'Honest prices and respectful people who stand by their commitments to customers.', ar: 'أسعار صادقة وفريق محترم يلتزم بتعهداته تجاه العملاء.' }, date: { en: 'March 2026', ar: 'مارس 2026' } },
  { name: 'Dewi', text: { en: 'Found a flight and hotel for Makkah in minutes, and paid in installments without hassle.', ar: 'وجدت رحلة وفندقاً في مكة خلال دقائق ودفعت بالتقسيط بسهولة.' }, date: { en: 'May 2026', ar: 'مايو 2026' } },
  { name: 'Agus', text: { en: 'Clear cancellation rules and a confirmation email right away. Will book again.', ar: 'شروط إلغاء واضحة وبريد تأكيد فوري. سأحجز مجدداً.' }, date: { en: 'April 2026', ar: 'أبريل 2026' } },
  { name: 'Sari', text: { en: 'The app is quick and the price alerts saved me a good amount on my Dubai trip.', ar: 'التطبيق سريع وتنبيهات الأسعار وفّرت لي مبلغاً جيداً في رحلة دبي.' }, date: { en: 'February 2026', ar: 'فبراير 2026' } },
];
const TINTS = ['bg-brand', 'bg-sky-700', 'bg-emerald-700', 'bg-violet-600', 'bg-amber-700'];

@Component({
  selector: 'app-testimonials',
  imports: [TranslatePipe, Icon, Rail],
  host: { class: 'mt-10 block sm:mt-14' },
  template: `
    <div class="mb-4 flex items-center justify-between gap-3">
      <h2 class="text-2xl font-extrabold text-brand">{{ 'reviews.title' | t }}</h2>
      <div class="flex gap-2">
        <button type="button" class="h-10 w-10 rounded-full border-2 border-brand bg-white p-2 text-brand enabled:hover:bg-brand-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300" [attr.aria-label]="'prev' | t" [disabled]="rail.atStart()" (click)="rail.scroll(-1)"><app-icon name="chevron" class="h-full w-full rotate-180 rtl:rotate-0" /></button>
        <button type="button" class="h-10 w-10 rounded-full border-2 border-brand bg-white p-2 text-brand enabled:hover:bg-brand-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300" [attr.aria-label]="'next' | t" [disabled]="rail.atEnd()" (click)="rail.scroll(1)"><app-icon name="chevron" class="h-full w-full rtl:rotate-180" /></button>
      </div>
    </div>
    <div appRail #rail="appRail" class="flex snap-x gap-4 overflow-x-auto pb-4 [scrollbar-width:none]">
      @for (r of reviews; track r.name; let i = $index) {
        <figure class="card flex w-[85%] shrink-0 snap-start flex-col gap-4 p-5 sm:w-[22rem]">
          <figcaption class="flex items-center gap-3">
            <span class="grid h-12 w-12 place-items-center rounded-full text-lg font-extrabold text-white" [class]="tint(i)" aria-hidden="true">{{ r.name[0] }}</span>
            <span><strong class="block">{{ r.name }}</strong><span class="text-sm text-amber-500" role="img" aria-label="5 / 5">★★★★★</span></span>
          </figcaption>
          <blockquote class="min-h-24 flex-1 text-base leading-relaxed text-slate-800">{{ i18n.pick(r.text) }}</blockquote>
          <div class="flex items-center justify-between"><p class="text-sm text-slate-400">{{ i18n.pick(r.date) }}</p><span class="grid h-6 w-6 place-items-center rounded-full bg-black" aria-hidden="true"><img src="logos/social/x.svg" alt="" class="h-3 w-3 invert"></span></div>
        </figure>
      }
    </div>
  `,
})
export class Testimonials {
  protected readonly i18n = inject(I18nService);
  protected readonly reviews = REVIEWS;
  protected readonly tint = (i: number) => TINTS[i % TINTS.length];
}
