import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CityId, Localized } from '../../core/models/hotel.model';
import { BookingStore } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { TranslatePipe } from '../pipes/translate.pipe';
import { Icon } from './icon';
import { Logo } from './logo';

const L = (en: string, ar: string): Localized => ({ en, ar });

@Component({
  selector: 'app-footer',
  imports: [TranslatePipe, Logo, Icon],
  host: { role: 'contentinfo', class: 'mt-16 block border-t border-slate-200 bg-white' },
  template: `
    <div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8 py-10">
      <div class="grid gap-8 border-b border-slate-200 pb-8 sm:grid-cols-3">
        @for (col of lists(); track col.title.en) {
          <div>
            <h2 class="mb-3 text-xs font-extrabold text-brand">{{ i18n.pick(col.title) }}</h2>
            <ul class="grid gap-1">
              @for (item of col.items; track item.label) {
                <li>
                  <button type="button" class="flex min-h-9 w-full items-center gap-2 text-start hover:text-brand" (click)="item.go()">
                    <app-icon name="chevron" class="h-4 w-4 text-brand rtl:rotate-180" />{{ item.label }}
                  </button>
                </li>
              }
            </ul>
          </div>
        }
      </div>

      <div class="grid gap-8 py-8 md:grid-cols-[2fr_1fr]">
        <div>
          <h2 class="mb-3 text-xs font-extrabold text-brand">{{ 'brand' | t }}</h2>
          <ul class="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            @for (link of links; track link.en) { <li class="text-slate-700">{{ i18n.pick(link) }}</li> }
          </ul>
        </div>
        <div>
          <h2 class="mb-3 text-xs font-extrabold text-brand">{{ 'footer.help' | t }}</h2>
          <a href="https://wa.me/6281100000000" target="_blank" rel="noopener noreferrer" class="flex items-center gap-2 font-semibold" dir="ltr"><img src="logos/social/whatsapp.svg" alt="" class="h-5 w-5" />+62 811 0000 0000</a>
          <ul class="mt-4 flex flex-wrap gap-3">
            @for (s of socials; track s.id) {
              <li><a [href]="s.url" target="_blank" rel="noopener noreferrer" class="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100" [attr.aria-label]="s.name"><img [src]="'logos/social/' + s.id + '.svg'" alt="" class="h-5 w-5" /></a></li>
            }
          </ul>
        </div>
      </div>

      <div class="border-t border-slate-200 pt-8 text-center">
        <h2 class="mb-4 text-xs font-extrabold text-brand">{{ 'footer.secure' | t }}</h2>
        <div class="flex items-center gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:justify-center" dir="ltr">
          <img src="logos/payment-methods.svg" width="654" height="36" alt="QRIS, GoPay, OVO, DANA, BCA, Mandiri, BNI, BRI, Visa, Mastercard" class="h-9 w-auto min-w-[34rem] object-contain" />
        </div>
      </div>

      <div class="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
        <div class="flex items-center gap-4"><app-logo /><p>{{ 'footer.rights' | t }}</p></div>
        <p class="font-semibold text-brand underline">{{ 'footer.legal' | t }}</p>
      </div>

      <p class="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-center text-xs text-amber-900" role="note">{{ 'footer.demo' | t }}</p>

    </div>
  `,
})
export class Footer {
  protected readonly i18n = inject(I18nService);
  private readonly data = inject(MockDataService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);

  protected readonly links = [
    L('About us', 'من نحن'), L('Privacy policy', 'سياسة الخصوصية'), L('Contact us', 'اتصل بنا'),
    L('Installments', 'التقسيط'), L('FAQs', 'الأسئلة الشائعة'), L('Register', 'التسجيل'),
    L('Blog', 'المدونة'), L('News', 'الأخبار'), L('Offers', 'العروض'), L('Careers', 'الوظائف'),
    L('Pay later', 'ادفع لاحقاً'), L('Trip planner', 'مخطط الرحلة'),
    L('Price guarantee', 'ضمان السعر'), L('Loyalty program', 'برنامج الولاء'),
  ];
  protected readonly socials = [
    { id: 'x', name: 'X', url: 'https://x.com/singgahapp' }, { id: 'facebook', name: 'Facebook', url: 'https://facebook.com/singgahapp' },
    { id: 'youtube', name: 'YouTube', url: 'https://youtube.com' }, { id: 'instagram', name: 'Instagram', url: 'https://instagram.com/singgahapp/' },
    { id: 'linkedin', name: 'LinkedIn', url: 'https://linkedin.com' },
    { id: 'tiktok', name: 'TikTok', url: 'https://tiktok.com' },
  ];

  private readonly airlines = ['Garuda Indonesia', 'Citilink', 'Batik Air', 'Lion Air', 'AirAsia Indonesia'];
  private readonly routes: [string, string][] = [['CGK', 'DPS'], ['CGK', 'YIA'], ['CGK', 'LBJ'], ['DPS', 'LOP'], ['CGK', 'BDO']];
  private readonly cities: CityId[] = ['bali', 'jakarta', 'yogyakarta', 'bandung', 'lombok'];

  protected lists() {
    const city = (code: string) => this.i18n.pick(this.data.airports.find((a) => a.code === code)!.city);
    return [
      { title: L('Popular airlines', 'شركات الطيران الشائعة'), items: this.airlines.map((label) => ({ label, go: () => this.router.navigate(['/flights/search']) })) },
      { title: L('Top flight routes', 'أشهر مسارات الطيران'), items: this.routes.map(([from, to]) => ({ label: `${city(from)} - ${city(to)}`, go: () => this.flight(from, to) })) },
      { title: L('Top hotel destinations', 'أشهر وجهات الفنادق'), items: this.cities.map((id) => ({ label: this.i18n.pick(this.data.destinations.find((d) => d.id === id)!.name), go: () => this.hotels(id) })) },
    ];
  }

  private flight(from: string, to: string) {
    this.store.flightSearch.update((s) => ({ ...s, legs: [{ ...s.legs[0], from, to }, ...s.legs.slice(1)] }));
    this.router.navigate(['/flights/search']);
  }

  private hotels(city: CityId) {
    this.store.hotelSearch.update((s) => ({ ...s, city }));
    this.store.resetFilters();
    this.router.navigate(['/hotels/search']);
  }
}
