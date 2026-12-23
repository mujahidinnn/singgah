import { Component, computed, inject, signal } from '@angular/core';
import { heroBg } from '../../core/data/destinations.mock';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { Router } from '@angular/router';
import { INCLUDES, TOURS, Tour } from '../../core/data/services.mock';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';

@Component({
  selector: 'app-tours',
  imports: [Select, DateRangePicker, CurrencyConvertPipe],
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-20 pt-8 text-white sm:pb-24 sm:pt-10" [style.background-image]="hero">
      <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ i18n.x('Tour packages', 'باقات الرحلات السياحية', 'Paket wisata') }}</h1>
        <p class="mt-2 text-white/80">{{ i18n.x('Ready-made trips with hotel, transfers and guide included.', 'رحلات جاهزة تشمل الفندق والنقل والمرشد.', 'Perjalanan siap berangkat: hotel, antar-jemput, dan pemandu sudah termasuk.') }}</p>
      </div>
    </section>

    <div class="mx-auto -mt-12 max-w-[88rem] px-4 sm:-mt-16 sm:px-6 lg:px-8">
      <form class="card grid gap-4 p-4 sm:p-5 sm:grid-cols-3" (submit)="$event.preventDefault()">
        <app-date-range-picker startLabel="departure" [single]="true" [minGap]="0" [(start)]="date" />
        <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('Travelers', 'المسافرون', 'Peserta') }}
          <app-select [options]="countOpts" [value]="people()" (valueChange)="people.set(+$any($event))" />
        </label>
        <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('Destination', 'الوجهة', 'Tujuan') }}
          <app-select [options]="cityOpts()" [value]="city()" (valueChange)="city.set($any($event))" />
        </label>
      </form>

      <ul class="mt-8 grid grid-cols-1 gap-4 pb-8 md:grid-cols-2 xl:grid-cols-3">
        @for (t of tours(); track t.id) {
          <li class="card flex flex-col overflow-hidden">
            <img [src]="t.image" alt="" loading="lazy" class="h-44 w-full bg-slate-200 object-cover" />
            <div class="flex flex-1 flex-col gap-3 p-4">
              <div class="flex items-start justify-between gap-2">
                <h2 class="text-lg font-extrabold">{{ i18n.pick(t.title) }}</h2>
                <span class="shrink-0 rounded-lg bg-brand px-2 py-0.5 text-sm font-bold text-white">{{ t.rating }}</span>
              </div>
              <p class="text-sm font-semibold text-brand">{{ t.days }} {{ i18n.x('days', 'أيام', 'hari') }}{{ t.nights ? ' ' + t.nights + ' ' + i18n.x('nights', 'ليال', 'malam') : '' }}</p>
              <ul class="grid gap-1 text-sm text-slate-600">@for (h of t.highlights; track h.en) { <li>✓ {{ i18n.pick(h) }}</li> }</ul>
              <ul class="flex flex-wrap gap-1.5 text-xs">@for (i of t.includes; track i) { <li class="rounded-full bg-slate-100 px-2.5 py-1">{{ i18n.pick(includes[i]) }}</li> }</ul>
              <div class="mt-auto flex items-end justify-between gap-2 border-t border-slate-100 pt-3">
                <p><span class="block text-xs text-slate-500">{{ i18n.x('per person', 'للشخص', 'per orang') }}</span><strong class="text-xl font-extrabold"><bdi>{{ t.price | price }}</bdi></strong></p>
                <button type="button" class="btn-primary" (click)="select(t)">{{ i18n.x('Book', 'احجز', 'Pesan') }} · {{ people() }}</button>
              </div>
            </div>
          </li>
        }
      </ul>
    </div>
  `,
})
export default class Tours {
  protected readonly hero = heroBg('1570789210967-2cac24afeb00');
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);
  protected readonly includes = INCLUDES;
  protected readonly countOpts = opts(Array.from({ length: 10 }, (_, i) => i + 1));
  protected readonly date = signal(isoDate(14));
  protected readonly people = signal(2);
  protected readonly city = signal('');
  protected readonly cities = computed(() => [...new Map(TOURS.map((t) => [t.city, this.i18n.pick(t.title)])).keys()].map((id) => ({ id, name: this.cityName(id) })));
  protected readonly cityOpts = computed(() => [{ value: '', label: this.i18n.x('All', 'الكل', 'Semua') }, ...this.cities().map((c): SelectOption => ({ value: c.id, label: c.name }))]);
  protected readonly tours = computed(() => TOURS.filter((t) => !this.city() || t.city === this.city()));

  private cityName(id: string) {
    return id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  }

  protected select(t: Tour) {
    const n = this.people();
    const dur = (l: 'en' | 'ar' | 'id') => ({ en: `${t.days}D${t.nights}N`, ar: `${t.days} أيام`, id: `${t.days}H${t.nights}M` })[l];
    this.store.select({
      kind: 'service', service: 'tour', date: this.date(), units: n, unitPrice: t.price,
      title: t.title,
      detail: { en: `${dur('en')} · ${t.includes.map((i) => INCLUDES[i].en).join(', ')}`, ar: `${dur('ar')} · ${t.includes.map((i) => INCLUDES[i].ar).join('، ')}`, id: `${dur('id')} · ${t.includes.map((i) => INCLUDES[i].id).join(', ')}` },
    });
    this.router.navigate(['/checkout']);
  }
}
