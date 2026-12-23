import { DOCUMENT, Location, ViewportScroller } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { filter, map } from 'rxjs';
import { I18nService } from './core/services/i18n.service';
import { stripLang } from './core/services/lang-url';
import { MockDataService } from './core/services/mock-data.service';
import { TranslationKey } from './core/services/translations';
import { TranslatePipe } from './shared/pipes/translate.pipe';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Footer } from './shared/components/footer';
import { CommandPalette } from './shared/components/command-palette';
import { Header } from './shared/components/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommandPalette, Header, Footer, TranslatePipe],
  template: `
    <button type="button" class="btn-primary sr-only z-50 focus:not-sr-only focus:fixed focus:start-2 focus:top-2" (click)="main.focus()">{{ 'skip' | t }}</button>
    <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{{ announce() }}</p>
    <app-header />
    <main #main tabindex="-1" class="min-h-screen outline-none"><router-outlet /></main>
    <app-footer />
    <app-command-palette />
  `,
})
export class App {
  protected readonly announce = signal('');

  constructor() {
    const router = inject(Router);
    const i18n = inject(I18nService);
    const data = inject(MockDataService);
    const title = inject(Title);
    const meta = inject(Meta);
    const doc = inject(DOCUMENT);
    const url = toSignal(router.events.pipe(filter((e) => e instanceof NavigationEnd), map((e) => e.urlAfterRedirects)), { initialValue: '/' });
    const notFound = toSignal(router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => { let r = router.routerState.snapshot.root; while (r.firstChild) r = r.firstChild; return !!r.data['notFound']; })), { initialValue: false });
    const route = computed(() => stripLang(url()).split(/[?#]/)[0]);
    const page = computed(() => {
      const path = route();
      if (path === '/trips') return i18n.x('My trips', 'رحلاتي', 'Perjalanan Saya');
      if (notFound()) return i18n.x('Page not found', 'الصفحة غير موجودة', 'Halaman tidak ditemukan');
      const slug = /^\/hotels\/(?!search)([^/]+)$/.exec(path)?.[1];
      const hotel = slug ? data.hotelBySlug(slug) : undefined;
      if (hotel) return i18n.pick(hotel.name);
      const keys: Record<string, TranslationKey> = { '/hotels/search': 'tab.hotels', '/flights/search': 'tab.flights', '/checkout': 'checkout.title', '/car-rental': 'nav.cars', '/trains': 'nav.trains', '/tracker': 'nav.tracker', '/bookings': 'nav.bookings', '/transfers': 'nav.transfers', '/tours': 'nav.tours', '/guides': 'nav.guides', '/wishlist': 'nav.wishlist' };
      return i18n.t(keys[path.replace(/^\/bookings\/.+/, '/bookings')] ?? 'hero.title');
    });
    effect(() => {
      const text = `${page()} | ${i18n.t('brand')}`;
      title.setTitle(text);
      this.announce.set(text);
    });

    const SITE = 'https://singgah.mujahidin.my.id';
    const descriptions: Record<string, [string, string, string]> = {
      '/': ['Compare and book hotels, flights, car rentals and train tickets across Bali, Jakarta, Yogyakarta, Bandung and Lombok. Demo prototype.', 'قارن واحجز الفنادق والرحلات وتأجير السيارات وتذاكر القطار في بالي وجاكرتا ويوغياكارتا وباندونغ ولومبوك. نموذج تجريبي.', 'Bandingkan dan pesan hotel, tiket pesawat, sewa mobil, dan tiket kereta ke Bali, Jakarta, Yogyakarta, Bandung, dan Lombok. Prototipe demo.'],
      '/hotels/search': ['Search hotels in Bali, Jakarta, Yogyakarta, Bandung, Lombok and Labuan Bajo. Filter by price, stars and meals.', 'ابحث عن فنادق في بالي وجاكرتا ويوغياكارتا وباندونغ ولومبوك ولابوان باجو. صفِّ حسب السعر والنجوم والوجبات.', 'Cari hotel di Bali, Jakarta, Yogyakarta, Bandung, Lombok, dan Labuan Bajo. Saring menurut harga, bintang, dan menu makan.'],
      '/flights/search': ['Compare flights between Indonesian cities by price, duration and airline.', 'قارن رحلات الطيران بين المدن الإندونيسية حسب السعر والمدة وشركة الطيران.', 'Bandingkan tiket pesawat antarkota di Indonesia menurut harga, durasi, dan maskapai.'],
      '/car-rental': ['Rent a car at the airport or in the city, with free cancellation on most cars.', 'استأجر سيارة من المطار أو داخل المدينة مع إلغاء مجاني لمعظم السيارات.', 'Sewa mobil di bandara atau di dalam kota, gratis pembatalan untuk sebagian besar mobil.'],
      '/trains': ['Book high-speed and intercity train tickets between Jakarta, Bandung, Yogyakarta and Surabaya.', 'احجز تذاكر القطار السريع وقطارات المدن بين جاكرتا وباندونغ ويوغياكارتا وسورابايا.', 'Pesan tiket kereta cepat dan antarkota antara Jakarta, Bandung, Yogyakarta, dan Surabaya.'],
      '/tracker': ['Track any flight: status, delays and gate changes by flight number or route.', 'تتبّع أي رحلة: الحالة والتأخيرات وتغييرات البوابة حسب رقم الرحلة أو المسار.', 'Lacak penerbangan: status, keterlambatan, dan perubahan gerbang menurut nomor atau rute.'],
      '/transfers': ['Book airport and hotel taxis with fixed prices.', 'احجز تاكسي المطار والفندق بأسعار ثابتة.', 'Pesan taksi bandara dan taksi hotel dengan harga tetap.'],
      '/tours': ['Tour packages in Bali, Yogyakarta, Komodo, Lombok, Bandung and Jakarta.', 'باقات رحلات في بالي ويوغياكارتا وكومودو ولومبوك وباندونغ وجاكرتا.', 'Paket wisata Bali, Yogyakarta, Komodo, Lombok, Bandung, dan Jakarta.'],
      '/guides': ['Hire a local tour guide by the day in Bali, Yogyakarta, Jakarta, Bandung, Lombok and Labuan Bajo.', 'استأجر مرشداً سياحياً محلياً باليوم.', 'Sewa pemandu wisata lokal per hari di Bali, Yogyakarta, Jakarta, Bandung, Lombok, dan Labuan Bajo.'],
      '/wishlist': ['Your saved hotels in one place.', 'فنادقك المحفوظة في مكان واحد.', 'Hotel favoritmu dalam satu tempat.'],
    };
    effect(() => {
      const path = route();
      const lang = i18n.lang();
      const ar = lang === 'ar';
      const slug = /^\/hotels\/(?!search)([^/]+)$/.exec(path)?.[1];
      const hotel = slug ? data.hotelBySlug(slug) : undefined;
      const text = hotel
        ? (ar ? `${i18n.pick(hotel.name)}، ${i18n.pick(hotel.address)}.` : lang === 'id' ? `${i18n.pick(hotel.name)}: ${i18n.t(('type.' + hotel.type) as TranslationKey).toLowerCase()} bintang ${hotel.stars}, ${i18n.pick(hotel.address)}.` : `${i18n.pick(hotel.name)}: ${hotel.stars}-star ${hotel.type}, ${i18n.pick(hotel.address)}.`)
        : (descriptions[path] ?? descriptions['/'])[{ en: 0, ar: 1, id: 2 }[lang]];
      const image = hotel ? `${SITE}/${hotel.images[0]}` : `${SITE}/og-image-${lang}.jpg`;
      const canonical = `${SITE}/${lang}${path === '/' ? '/' : path}`;
      const heading = `${page()} | ${i18n.t('brand')}`;
      const privatePage = notFound() || path === '/checkout' || path.startsWith('/bookings') || path === '/trips' || path === '/wishlist';
      meta.updateTag({ name: 'description', content: text });
      meta.updateTag({ name: 'robots', content: privatePage ? 'noindex, nofollow' : 'index, follow, max-image-preview:large' });
      meta.updateTag({ property: 'og:title', content: heading });
      meta.updateTag({ property: 'og:description', content: text });
      meta.updateTag({ property: 'og:url', content: canonical });
      meta.updateTag({ property: 'og:image', content: image });
      meta.updateTag({ property: 'og:locale', content: { en: 'en_US', ar: 'ar_SA', id: 'id_ID' }[lang] });
      meta.updateTag({ name: 'twitter:title', content: heading });
      meta.updateTag({ name: 'twitter:description', content: text });
      meta.updateTag({ name: 'twitter:image', content: image });
      doc.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
      for (const l of ['id', 'en', 'ar', 'x-default']) {
        const href = `${SITE}/${l === 'x-default' ? 'id' : l}${path === '/' ? '/' : path}`;
        let link = doc.querySelector(`link[rel="alternate"][hreflang="${l}"]`);
        if (!link) { link = doc.createElement('link'); link.setAttribute('rel', 'alternate'); link.setAttribute('hreflang', l); doc.head.appendChild(link); }
        link.setAttribute('href', href);
      }
    });

    const location = inject(Location);
    effect(() => {
      const lang = i18n.lang();
      if (router.navigated && !location.path().startsWith(`/${lang}`)) untracked(() => location.go(router.url));
    });

    inject(ViewportScroller).setOffset(() => [0, (document.querySelector('app-header')?.clientHeight ?? 61) + 16]);
  }
}
