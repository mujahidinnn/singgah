import { Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { thumb } from '../../core/data/destinations.mock';
import { Hotel } from '../../core/models/hotel.model';
import { BookingStore, lowestPrice, matchingRates } from '../../core/services/booking-store.service';
import { CurrencyService } from '../../core/services/currency.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { Icon } from '../../shared/components/icon';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

const AMENITIES = ['wifi', 'pool', 'spa', 'parking', 'gym', 'restaurant', 'shuttle'] as const;

@Component({
  selector: 'app-compare',
  imports: [RouterLink, Icon, TranslatePipe],
  template: `
    @if (items().length) {
      <div class="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(15,23,42,.08)] backdrop-blur" role="region" [attr.aria-label]="i18n.x('Compare hotels', 'مقارنة الفنادق', 'Bandingkan hotel')">
        <div class="mx-auto flex max-w-[88rem] flex-wrap items-center gap-3">
          <ul class="flex min-w-0 flex-1 gap-2">
            @for (h of items(); track h.id) {
              <li class="flex min-w-0 items-center gap-2 rounded-xl bg-slate-100 py-1 pe-1 ps-2 text-sm font-semibold">
                <span class="truncate">{{ i18n.pick(h.name) }}</span>
                <button type="button" class="grid h-7 w-7 shrink-0 place-items-center rounded-full hover:bg-slate-200" [attr.aria-label]="i18n.x('Remove', 'إزالة', 'Hapus') + ' ' + i18n.pick(h.name)" (click)="store.toggleCompare(h.id)"><app-icon name="close" class="h-4 w-4" /></button>
              </li>
            }
          </ul>
          <button type="button" class="text-sm font-bold text-slate-500 hover:underline" (click)="store.compare.set([])">{{ i18n.x('Clear', 'مسح', 'Kosongkan') }}</button>
          <button type="button" class="btn-primary" [disabled]="items().length < 2" (click)="open()">{{ i18n.x('Compare', 'قارن', 'Bandingkan') }} ({{ items().length }}/3)</button>
        </div>
      </div>
    }
    <dialog #dlg class="m-auto w-[min(72rem,94vw)] rounded-2xl p-0 backdrop:bg-slate-900/60" [attr.aria-label]="i18n.x('Compare hotels', 'مقارنة الفنادق', 'Bandingkan hotel')">
      <div class="flex items-center justify-between border-b border-slate-200 p-4">
        <h2 class="text-lg font-extrabold">{{ i18n.x('Compare hotels', 'مقارنة الفنادق', 'Bandingkan hotel') }}</h2>
        <button type="button" class="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100" [attr.aria-label]="'close' | t" (click)="dlg.close()"><app-icon name="close" class="h-5 w-5" /></button>
      </div>
      <div class="overflow-x-auto p-4">
        <table class="w-full min-w-[40rem] border-separate border-spacing-0 text-sm">
          <caption class="sr-only">{{ i18n.x('Hotel comparison', 'مقارنة الفنادق', 'Perbandingan hotel') }}</caption>
          <thead>
            <tr>
              <th class="w-36 p-2"><span class="sr-only">{{ i18n.x('Feature', 'الميزة', 'Fitur') }}</span></th>
              @for (c of cols(); track c.h.id) {
                <th class="p-2 text-start align-top">
                  <img [src]="thumb(c.h.images[0], 400)" alt="" class="h-24 w-full rounded-xl object-cover" />
                  <a [routerLink]="['/hotels', c.h.slug]" (click)="dlg.close()" class="mt-2 block font-extrabold hover:text-brand">{{ i18n.pick(c.h.name) }}</a>
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (r of rows; track r.key) {
              <tr class="odd:bg-slate-50">
                <th scope="row" class="p-2 text-start font-semibold text-slate-600">{{ i18n.x(r.en, r.ar, r.id) }}</th>
                @for (c of cols(); track c.h.id) {
                  <td class="p-2" [class]="best(r.key, c) ? 'font-extrabold text-success' : ''"><bdi>{{ cell(r.key, c) }}</bdi>@if (r.key === 'price') { <span class="text-xs font-normal text-slate-500"> {{ i18n.x('/ night', '/ ليلة', '/ malam') }}</span> }</td>
                }
              </tr>
            }
            @for (a of amenities; track a) {
              <tr class="odd:bg-slate-50">
                <th scope="row" class="p-2 text-start font-semibold text-slate-600">{{ $any('amenity.' + a) | t }}</th>
                @for (c of cols(); track c.h.id) {
                  <td class="p-2">@if (c.h.amenities.includes(a)) { <app-icon name="check" class="h-5 w-5 text-success" /><span class="sr-only">{{ i18n.x('Yes', 'نعم', 'Ya') }}</span> } @else { <span class="text-slate-400" aria-label="-">—</span> }</td>
                }
              </tr>
            }
            <tr>
              <th class="p-2"><span class="sr-only">{{ i18n.x('Action', 'إجراء', 'Aksi') }}</span></th>
              @for (c of cols(); track c.h.id) {
                <td class="p-2"><a [routerLink]="['/hotels', c.h.slug]" (click)="dlg.close()" class="btn-primary w-full">{{ 'selectRoom' | t }}</a></td>
              }
            </tr>
          </tbody>
        </table>
      </div>
    </dialog>
  `,
})
export class CompareBar {
  protected readonly store = inject(BookingStore);
  protected readonly i18n = inject(I18nService);
  private readonly data = inject(MockDataService);
  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  protected readonly thumb = thumb;
  protected readonly amenities = AMENITIES;
  protected readonly items = computed(() => this.store.compare().map((id) => this.data.hotels.find((h) => h.id === id)).filter((h): h is Hotel => !!h));
  protected readonly cols = computed(() => this.items().map((h) => ({
    h, price: lowestPrice(h, this.store.filters()), free: matchingRates(h, this.store.filters()).some((r) => r.freeCancellation),
  })));
  protected readonly rows = [
    { key: 'price', en: 'Price', ar: 'السعر', id: 'Harga' },
    { key: 'rating', en: 'Guest rating', ar: 'تقييم الضيوف', id: 'Penilaian tamu' },
    { key: 'stars', en: 'Stars', ar: 'النجوم', id: 'Bintang' },
    { key: 'type', en: 'Type', ar: 'النوع', id: 'Jenis' },
    { key: 'distance', en: 'Distance to landmark', ar: 'المسافة إلى المعلم', id: 'Jarak ke landmark' },
    { key: 'center', en: 'Distance to center', ar: 'المسافة إلى المركز', id: 'Jarak ke pusat kota' },
    { key: 'free', en: 'Free cancellation', ar: 'إلغاء مجاني', id: 'Gratis pembatalan' },
  ] as const;

  protected cell(key: string, c: { h: Hotel; price: number; free: boolean }): string {
    switch (key) {
      case 'price': return this.money(c.price);
      case 'rating': return `${c.h.rating.toFixed(1)} (${c.h.reviewCount})`;
      case 'stars': return '★'.repeat(c.h.stars);
      case 'type': return this.i18n.t(`type.${c.h.type}`);
      case 'distance': return `${c.h.distanceKm} km`;
      case 'center': return `${c.h.distanceFromCenterKm} km`;
      default: return c.free ? this.i18n.x('Yes', 'نعم', 'Ya') : this.i18n.x('No', 'لا', 'Tidak');
    }
  }

  protected best(key: string, c: { h: Hotel; price: number; free: boolean }): boolean {
    const all = this.cols();
    if (all.length < 2) return false;
    switch (key) {
      case 'price': return c.price === Math.min(...all.map((x) => x.price));
      case 'rating': return c.h.rating === Math.max(...all.map((x) => x.h.rating));
      case 'stars': return c.h.stars === Math.max(...all.map((x) => x.h.stars));
      case 'distance': return c.h.distanceKm === Math.min(...all.map((x) => x.h.distanceKm));
      case 'center': return c.h.distanceFromCenterKm === Math.min(...all.map((x) => x.h.distanceFromCenterKm));
      case 'free': return c.free && all.some((x) => !x.free);
      default: return false;
    }
  }

  private readonly currency = inject(CurrencyService);
  private money(sar: number) { return this.currency.format(sar); }

  protected open() { this.dlg().nativeElement.showModal(); }
}
