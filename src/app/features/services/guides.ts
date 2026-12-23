import { Component, computed, inject, signal } from '@angular/core';
import { heroBg } from '../../core/data/destinations.mock';
import { Router } from '@angular/router';
import { GUIDES, GUIDE_LANGS, Guide, Lang, SPECIALTIES } from '../../core/data/services.mock';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { DateRangePicker } from '../../shared/components/date-range-picker';
import { Icon } from '../../shared/components/icon';
import { Select, SelectOption, opts } from '../../shared/components/select';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';

@Component({
  selector: 'app-guides',
  imports: [DateRangePicker, Icon, Select, CurrencyConvertPipe],
  template: `
    <section class="bg-brand-900 bg-cover bg-center pb-20 pt-8 text-white sm:pb-24 sm:pt-10" [style.background-image]="hero">
      <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-extrabold">{{ i18n.x('Local tour guides', 'مرشدون سياحيون محليون', 'Pemandu wisata lokal') }}</h1>
        <p class="mt-2 max-w-2xl text-white/80">{{ i18n.x('Hire a guide who knows the place, speaks your language and tailors the day to you.', 'استأجر مرشداً يعرف المكان ويتحدث لغتك.', 'Sewa pemandu yang paham daerahnya, bisa berbahasa Anda, dan menyesuaikan hari Anda.') }}</p>
      </div>
    </section>

    <div class="mx-auto -mt-12 max-w-[88rem] px-4 sm:-mt-16 sm:px-6 lg:px-8">
      <form class="card grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4" (submit)="$event.preventDefault()">
        <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('Destination', 'الوجهة', 'Tujuan') }}
          <app-select [options]="cityOpts()" [value]="city()" (valueChange)="city.set($any($event))" />
        </label>
        <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('Language', 'اللغة', 'Bahasa') }}
          <app-select [options]="langOpts()" [value]="lang()" (valueChange)="lang.set($any($event))" />
        </label>
        <app-date-range-picker startLabel="departure" [single]="true" [minGap]="0" [(start)]="date" />
        <label class="grid gap-1 text-xs font-semibold text-slate-500">{{ i18n.x('Days', 'الأيام', 'Jumlah hari') }}
          <app-select [options]="dayOpts" [value]="days()" (valueChange)="days.set(+$any($event))" />
        </label>
      </form>

      <p class="mb-3 mt-6 text-sm text-slate-500" aria-live="polite">{{ list().length }} {{ i18n.x('guides', 'مرشدين', 'pemandu') }}</p>
      <ul class="grid grid-cols-1 gap-4 pb-8 md:grid-cols-2 xl:grid-cols-3">
        @for (g of list(); track g.id) {
          <li class="card flex min-w-0 flex-col gap-3 p-4 sm:p-5">
            <div class="flex items-center gap-3">
              <span class="grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl font-extrabold text-white" [style.background]="'linear-gradient(135deg,hsl(' + g.hue + ' 65% 38%),hsl(' + (g.hue + 40) + ' 70% 30%))'" aria-hidden="true">{{ initials(g) }}</span>
              <div class="min-w-0">
                <h3 class="truncate text-lg font-extrabold">{{ g.name }}</h3>
                <p class="flex items-center gap-1 text-sm text-slate-500"><app-icon name="pin" class="h-4 w-4 text-brand" />{{ cityName(g) }} · {{ g.years }} {{ i18n.x('yrs', 'سنوات', 'thn') }}</p>
              </div>
              <span class="ms-auto flex shrink-0 items-center gap-1 rounded-lg bg-brand px-2 py-1 text-sm font-bold text-white"><app-icon name="star" class="h-3.5 w-3.5" [filled]="true" />{{ g.rating }}</span>
            </div>
            <p class="text-sm text-slate-600">{{ i18n.pick(g.bio) }}</p>
            <ul class="flex flex-wrap gap-1.5 text-xs">
              @for (l of g.languages; track l) { <li class="flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand"><app-icon name="languages" class="h-3.5 w-3.5" />{{ langs[l] }}</li> }
              @for (s of g.specialties; track s) { <li class="rounded-full bg-slate-100 px-2.5 py-1">{{ i18n.pick(specialties[s]) }}</li> }
            </ul>
            <p class="flex items-center gap-1.5 text-xs text-slate-500"><app-icon name="badge" class="h-4 w-4 text-success" />{{ g.trips }} {{ i18n.x('trips guided', 'رحلة', 'perjalanan dipandu') }}</p>
            <div class="mt-auto flex items-end justify-between gap-2 border-t border-slate-100 pt-3">
              <p><span class="block text-xs text-slate-500">{{ i18n.x('per day', 'لليوم', 'per hari') }}</span><strong class="text-xl font-extrabold"><bdi>{{ g.price | price }}</bdi></strong></p>
              <button type="button" class="btn-primary" (click)="select(g)">{{ i18n.x('Book', 'احجز', 'Pesan') }} · {{ days() }} {{ i18n.x('day(s)', 'يوم', 'hari') }}</button>
            </div>
          </li>
        } @empty {
          <li class="card p-6 text-center text-slate-600 md:col-span-2 xl:col-span-3">{{ i18n.x('No guides match. Try another language or destination.', 'لا يوجد مرشدون مطابقون.', 'Tidak ada pemandu yang cocok. Coba bahasa atau tujuan lain.') }}</li>
        }
      </ul>
    </div>
  `,
})
export default class Guides {
  protected readonly hero = heroBg('1488646953014-85cb44e25828');
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);
  private readonly data = inject(MockDataService);
  protected readonly langs = GUIDE_LANGS;
  protected readonly specialties = SPECIALTIES;
  protected readonly dayOpts = opts([1, 2, 3, 4, 5, 6, 7]);
  protected readonly city = signal('');
  protected readonly lang = signal('');
  protected readonly date = signal(isoDate(10));
  protected readonly days = signal(1);

  protected readonly cityOpts = computed((): SelectOption[] => [
    { value: '', label: this.i18n.x('All', 'الكل', 'Semua') },
    ...[...new Set(GUIDES.map((g) => g.city))].map((id) => ({ value: id, label: this.i18n.pick(this.data.destinations.find((d) => d.id === id)!.name) })),
  ]);
  protected readonly langOpts = computed((): SelectOption[] => [{ value: '', label: this.i18n.x('Any', 'أي لغة', 'Semua') }, ...Object.entries(GUIDE_LANGS).map(([value, label]) => ({ value, label }))]);
  protected readonly list = computed(() =>
    GUIDES.filter((g) => (!this.city() || g.city === this.city()) && (!this.lang() || g.languages.includes(this.lang() as Lang))).sort((a, b) => b.rating - a.rating));

  protected initials = (g: Guide) => g.name.split(' ').slice(-2).map((w) => w[0]).join('');
  protected cityName = (g: Guide) => this.i18n.pick(this.data.destinations.find((d) => d.id === g.city)!.name);

  protected select(g: Guide) {
    const n = this.days();
    const city = this.data.destinations.find((d) => d.id === g.city)!.name;
    this.store.select({
      kind: 'service', service: 'guide', date: this.date(), units: n, unitPrice: g.price,
      title: { en: `Tour guide ${g.name}`, ar: `المرشد ${g.name}`, id: `Pemandu wisata ${g.name}` },
      detail: { en: `${city.en} · ${g.languages.map((l) => GUIDE_LANGS[l]).join(', ')}`, ar: `${city.ar} · ${g.languages.map((l) => GUIDE_LANGS[l]).join('، ')}`, id: `${city.id ?? city.en} · ${g.languages.map((l) => GUIDE_LANGS[l]).join(', ')}` },
    });
    this.router.navigate(['/checkout']);
  }
}
