import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { photo } from '../../core/data/destinations.mock';
import { CityId } from '../../core/models/hotel.model';
import { BookingStore } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { Icon } from '../../shared/components/icon';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { Rail } from '../../shared/directives/rail.directive';
import { RecentlyViewed } from '../wishlist/recently-viewed';
import { FeaturedHotels, FlightDeals, Testimonials } from './home-extras';
import { SearchTab, SearchWidget } from './search-widget';

@Component({
  imports: [RouterLink, Rail, SearchWidget, FlightDeals, FeaturedHotels, Testimonials, Icon, TranslatePipe, CurrencyConvertPipe, RecentlyViewed],
  templateUrl: './home.html',
})
export default class Home {
  protected readonly i18n = inject(I18nService);
  protected readonly data = inject(MockDataService);
  private readonly store = inject(BookingStore);
  private readonly router = inject(Router);

  readonly tab = input<string>();
  protected readonly searchTab = computed<SearchTab>(() => {
    const tab = this.tab();
    return tab === 'flights' || tab === 'packages' ? tab : 'hotels';
  });

  protected readonly hero = photo('1537996194471-e657df975ab4', 1400);
  protected readonly copied = signal('');

  protected readonly tiers = [
    { name: 'loyalty.tier.silver', from: '0', dot: 'bg-slate-400', perks: ['loyalty.perk.points', 'loyalty.perk.deals'] },
    { name: 'loyalty.tier.gold', from: '5,000', dot: 'bg-gold', perks: ['loyalty.perk.points2', 'loyalty.perk.deals', 'loyalty.perk.support'] },
    { name: 'loyalty.tier.platinum', from: '20,000', dot: 'bg-brand', perks: ['loyalty.perk.points3', 'loyalty.perk.upgrade', 'loyalty.perk.lounge'] },
  ] as const;

  protected readonly facts = [
    { icon: 'tag', big: 'Rp 1,2T+', text: { en: 'saved by travelers in 2026', ar: 'وفّره المسافرون في 2026' } },
    { icon: 'heart', big: '91%', text: { en: 'satisfied and keep choosing us', ar: 'راضون ويواصلون اختيارنا' } },
    { icon: 'user', big: '3M+', text: { en: 'travelers trust us', ar: 'مسافر يثقون بنا' } },
    { icon: 'bed', big: '2M+', text: { en: 'hotels and 500 airlines', ar: 'فندق و500 شركة طيران' } },
  ] as const;

  protected readonly services = [
    { route: '/transfers', icon: 'taxi', en: 'Airport taxi', ar: 'تاكسي المطار', id: 'Taksi bandara', den: 'Fixed price, free waiting', dar: 'سعر ثابت وانتظار مجاني', did: 'Harga tetap, gratis tunggu' },
    { route: '/transfers', icon: 'building', en: 'Hotel taxi', ar: 'تاكسي الفندق', id: 'Taksi hotel', den: 'Ride or hire by the hour', dar: 'مشوار أو بالساعة', did: 'Antar atau sewa per jam' },
    { route: '/tours', icon: 'package', en: 'Tour packages', ar: 'باقات الرحلات', id: 'Paket wisata', den: 'Hotel, transfer and guide', dar: 'فندق ونقل ومرشد', did: 'Hotel, antar-jemput, pemandu' },
    { route: '/car-rental', icon: 'car', en: 'Car rental', ar: 'تأجير السيارات', id: 'Sewa mobil', den: 'Airport and city pick-up', dar: 'استلام من المطار والمدينة', did: 'Ambil di bandara atau kota' },
  ] as const;

  protected readonly trust = [
    { icon: 'tag', title: 'trust.price', text: 'trust.price.d' },
    { icon: 'bolt', title: 'trust.instant', text: 'trust.instant.d' },
    { icon: 'headset', title: 'trust.support', text: 'trust.support.d' },
    { icon: 'card', title: 'trust.pay', text: 'trust.pay.d' },
  ] as const;

  protected readonly offers = [
    { code: 'SINGGAH10', title: 'offer.stay', image: photo('1537996194471-e657df975ab4') },
    { code: 'SAVE15', title: 'offer.flight', image: photo('1566073771259-6a8506099945') },
    { code: 'SINGGAH10', title: 'offer.stay', image: photo('1571896349842-33c89424de2d') },
    { code: 'FLY12', title: 'offer.fly', image: photo('1542314831-068cd1dbfeeb') },
    { code: 'BALI20', title: 'offer.umrah', image: photo('1555400038-63f5ba517a47') },
    { code: 'WEEKEND8', title: 'offer.weekend', image: photo('1551882547-ff40c63fe5fa') },
    { code: 'FAMILY10', title: 'offer.family', image: photo('1590523278191-995cbcda646b') },
  ] as const;

  protected readonly spans = ['lg:col-span-2 lg:row-span-2', 'lg:col-span-2', '', '', 'lg:col-span-2', 'lg:col-span-2'];

  protected async copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      this.copied.set(code);
      setTimeout(() => this.copied.set(''), 2000);
    } catch {
    }
  }

  protected explore(city: CityId) {
    this.store.hotelSearch.update((s) => ({ ...s, city }));
    this.store.resetFilters();
    this.router.navigate(['/hotels/search']);
  }
}
