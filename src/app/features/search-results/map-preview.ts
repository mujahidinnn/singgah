import { Component, computed, inject, viewChild } from '@angular/core';
import { Hotel } from '../../core/models/hotel.model';
import { BookingStore, lowestPrice } from '../../core/services/booking-store.service';
import { CurrencyService } from '../../core/services/currency.service';
import { I18nService } from '../../core/services/i18n.service';
import { HotelMap } from '../../shared/components/hotel-map';
import { Modal } from '../../shared/components/modal';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-map-preview',
  imports: [Modal, HotelMap, TranslatePipe],
  host: { class: 'block' },
  template: `
    <button type="button" dir="ltr" class="relative block h-28 w-full overflow-hidden rounded-xl bg-slate-200 bg-cover bg-center" [style.background-image]="tile()" (click)="map.open()">
      <span class="absolute inset-x-0 bottom-3 mx-auto w-max rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white">{{ 'map.show' | t }}</span>
    </button>
    <app-modal #map [heading]="'map.show' | t" wide="xl">
      <app-hotel-map class="h-[min(70dvh,40rem)]" [pins]="pins()" (picked)="show($event)" />
      <p class="mt-2 text-xs text-slate-500">{{ 'map.note' | t }}</p>
    </app-modal>
  `,
})
export class MapPreview {
  private readonly store = inject(BookingStore);
  protected readonly i18n = inject(I18nService);
  private readonly money = inject(CurrencyService);
  protected readonly map = viewChild.required<Modal>('map');

  protected readonly tile = computed(() => {
    const first = this.store.hotelResults()[0];
    if (!first) return '';
    const z = 13, rad = (first.location.lat * Math.PI) / 180;
    const x = Math.floor(((first.location.lng + 180) / 360) * 2 ** z);
    const y = Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * 2 ** z);
    return `url(https://tile.openstreetmap.org/${z}/${x}/${y}.png)`;
  });

  protected readonly pins = computed(() =>
    this.store.hotelResults().map((hotel) => ({ hotel, label: this.money.format(lowestPrice(hotel, this.store.filters())) })));

  protected show(hotel: Hotel) {
    this.map().close();
    document.getElementById(hotel.slug)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
