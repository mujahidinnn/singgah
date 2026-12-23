import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { RouterLink } from '@angular/router';
import { BookingStore } from '../../core/services/booking-store.service';
import { CURRENCIES, Currency, CurrencyService } from '../../core/services/currency.service';
import { Palette } from '../../core/services/palette.service';
import { I18nService, LANGS } from '../../core/services/i18n.service';
import { TranslatePipe } from '../pipes/translate.pipe';
import { Icon } from './icon';
import { Logo } from './logo';
import { stripLang } from '../../core/services/lang-url';
import { PHONE_CODES } from '../../core/data/phone-codes';
import { Modal } from './modal';
import { Dropdown } from '../directives/dropdown.directive';
import { Select, SelectOption } from './select';

@Component({
  selector: 'app-header',
  imports: [RouterLink, NgTemplateOutlet, TranslatePipe, Icon, Logo, Modal, Dropdown, Select],
  host: { role: 'banner', class: 'sticky top-0 z-40 block border-b border-slate-200 bg-white/95 backdrop-blur' },
  templateUrl: './header.html',
})
export class Header {
  protected readonly i18n = inject(I18nService);
  protected readonly money = inject(CurrencyService);
  protected readonly store = inject(BookingStore);
  protected readonly palette = inject(Palette);
  protected readonly currencies = CURRENCIES;
  protected readonly langs = LANGS;
  protected readonly primary = [
    { key: 'nav.hotels', route: '/', query: { tab: 'hotels' }, fragment: undefined, icon: 'bed' },
    { key: 'nav.flights', route: '/', query: { tab: 'flights' }, fragment: undefined, icon: 'plane' },
    { key: 'nav.packages', route: '/', query: { tab: 'packages' }, fragment: undefined, icon: 'package' },
    { key: 'nav.trains', route: '/trains', query: {}, fragment: undefined, icon: 'train' },
  ] as const;
  protected readonly services = [
    { key: 'nav.transfers', route: '/transfers', icon: 'taxi', en: 'Airport and hotel rides', ar: 'مشاوير المطار والفندق', id: 'Antar bandara dan hotel' },
    { key: 'nav.cars', route: '/car-rental', icon: 'car', en: 'Self-drive or with driver', ar: 'بنفسك أو مع سائق', id: 'Lepas kunci atau dengan sopir' },
    { key: 'nav.tours', route: '/tours', icon: 'palm', en: 'Ready-made trips', ar: 'رحلات جاهزة', id: 'Perjalanan siap berangkat' },
    { key: 'nav.guides', route: '/guides', icon: 'compass', en: 'Local guides by the day', ar: 'مرشدون محليون باليوم', id: 'Pemandu lokal per hari' },
    { key: 'nav.tracker', route: '/tracker', icon: 'route', en: 'Flight status live', ar: 'حالة الرحلات', id: 'Status penerbangan' },
  ] as const;
  protected readonly mobileLinks = [
    ...this.primary,
    ...this.services.map((s) => ({ key: s.key, route: s.route, query: {}, fragment: undefined, icon: s.icon })),
    { key: 'nav.offers', route: '/', query: {}, fragment: 'offers', icon: 'tag' },
    { key: 'nav.bookings', route: '/bookings', query: {}, fragment: undefined, icon: 'ticket' },
    { key: 'nav.wishlist', route: '/wishlist', query: {}, fragment: undefined, icon: 'heart' },
  ] as const;
  protected readonly menu = signal(false);

  private readonly router = inject(Router);
  private readonly url = toSignal(this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => this.router.url)), {
    initialValue: this.router.url,
  });
  protected readonly active = computed(() => {
    const url = stripLang(this.url());
    for (const l of [...this.primary, ...this.services]) if (l.route !== '/' && url.startsWith(l.route)) return l.key;
    if (url.startsWith('/flights') || url.includes('tab=flights')) return 'nav.flights';
    if (url.includes('tab=packages')) return 'nav.packages';
    if (url.startsWith('/hotels') || url.includes('tab=hotels')) return 'nav.hotels';
    return '';
  });

  protected readonly servicesActive = computed(() => this.services.some((s) => s.key === this.active()));

  constructor() {
    effect(() => { this.url(); untracked(() => this.menu.set(false)); });
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', `${host.offsetHeight}px`));
      observer.observe(host);
      destroy.onDestroy(() => observer.disconnect());
    });
  }

  protected setCurrency(value: Currency) {
    this.money.currency.set(value);
  }

  protected readonly valid = signal(false);

  protected readonly phoneOpts: SelectOption[] = PHONE_CODES.map((c) => ({ value: c.code, label: `${c.flag} ${c.code}` }));
  protected readonly phoneCode = signal<string | number>(PHONE_CODES[0].code);

  protected login(event: Event, phoneCode: string, phone: string, modal: Modal) {
    event.preventDefault();
    if (!(event.target as HTMLFormElement).reportValidity()) return;
    this.store.setUser({ phoneCode, phone });
    this.valid.set(false);
    modal.close();
  }
}
