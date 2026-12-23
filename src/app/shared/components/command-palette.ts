import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BookingStore } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { Palette } from '../../core/services/palette.service';
import { Icon, IconName } from './icon';

interface Item { id: string; group: string; label: string; hint: string; icon: IconName; go: () => void }

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

@Component({
  selector: 'app-command-palette',
  imports: [Icon],
  host: { '(document:keydown)': 'onKey($event)' },
  template: `
    <dialog #dlg class="m-0 mx-auto mt-[10vh] w-[min(40rem,94vw)] rounded-2xl p-0 shadow-2xl backdrop:bg-slate-900/60" [attr.aria-label]="i18n.x('Search', 'بحث', 'Cari')" (close)="palette.open.set(false)" (click)="$event.target === dlg && dlg.close()">
      <div class="flex items-center gap-3 border-b border-slate-200 px-4">
        <app-icon name="search" class="h-5 w-5 shrink-0 text-slate-400" />
        <input #input type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="palette-list" [attr.aria-label]="i18n.x('Search', 'بحث', 'Cari')" autocomplete="off" spellcheck="false"
          class="h-14 min-w-0 flex-1 bg-transparent text-base outline-none" [attr.aria-activedescendant]="results().length ? 'pal-' + active() : null"
          [placeholder]="i18n.x('Search cities, hotels, bookings or pages…', 'ابحث عن مدن أو فنادق أو حجوزات…', 'Cari kota, hotel, pesanan, atau halaman…')"
          [value]="query()" (input)="query.set($any($event.target).value); active.set(0)" />
        <kbd class="hidden rounded border border-slate-300 px-1.5 py-0.5 text-xs text-slate-500 sm:block">Esc</kbd>
      </div>
      <ul id="palette-list" role="listbox" class="max-h-[60vh] overflow-y-auto p-2">
        @for (r of results(); track r.id; let i = $index) {
          @if (i === 0 || results()[i - 1].group !== r.group) { <li role="presentation" class="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">{{ r.group }}</li> }
          <li role="option" [id]="'pal-' + i" [attr.aria-selected]="i === active()" class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5" [class]="i === active() ? 'bg-brand-50' : ''" (mousemove)="active.set(i)" (click)="run(r)">
            <app-icon [name]="r.icon" class="h-5 w-5 shrink-0 text-brand" />
            <span class="min-w-0 flex-1 truncate font-semibold">{{ r.label }}</span>
            <span class="shrink-0 text-xs text-slate-500">{{ r.hint }}</span>
          </li>
        } @empty {
          <li class="px-3 py-8 text-center text-sm text-slate-500">{{ i18n.x('Nothing found.', 'لا توجد نتائج.', 'Tidak ada hasil.') }}</li>
        }
      </ul>
    </dialog>
  `,
})
export class CommandPalette {
  protected readonly i18n = inject(I18nService);
  protected readonly palette = inject(Palette);
  private readonly router = inject(Router);
  private readonly data = inject(MockDataService);
  private readonly store = inject(BookingStore);
  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  protected readonly query = signal('');
  protected readonly active = signal(0);

  private readonly pages = computed<Item[]>(() => {
    const x = this.i18n.x.bind(this.i18n);
    const g = x('Pages', 'الصفحات', 'Halaman');
    const nav = (id: string, label: string, icon: IconName, path: string[]): Item => ({ id, group: g, label, hint: '', icon, go: () => this.router.navigate(path) });
    return [
      nav('p-home', x('Home', 'الرئيسية', 'Beranda'), 'landmark', ['/']),
      nav('p-hotels', x('Hotels', 'الفنادق', 'Hotel'), 'bed', ['/hotels/search']),
      nav('p-flights', x('Flights', 'الرحلات', 'Pesawat'), 'plane', ['/flights/search']),
      nav('p-trains', x('Trains', 'القطارات', 'Kereta'), 'train', ['/trains']),
      nav('p-cars', x('Car rental', 'تأجير السيارات', 'Sewa mobil'), 'car', ['/car-rental']),
      nav('p-transfers', x('Airport & hotel rides', 'مشاوير المطار', 'Taksi bandara & hotel'), 'taxi', ['/transfers']),
      nav('p-tours', x('Tours', 'الرحلات السياحية', 'Paket wisata'), 'palm', ['/tours']),
      nav('p-guides', x('Local guides', 'مرشدون محليون', 'Pemandu wisata'), 'compass', ['/guides']),
      nav('p-tracker', x('Flight tracker', 'تتبع الرحلات', 'Lacak penerbangan'), 'route', ['/tracker']),
      nav('p-bookings', x('My bookings', 'حجوزاتي', 'Pesanan Saya'), 'ticket', ['/bookings']),
      nav('p-trips', x('My trips', 'رحلاتي', 'Perjalanan Saya'), 'route', ['/trips']),
      nav('p-wishlist', x('Wishlist', 'المفضلة', 'Favorit'), 'heart', ['/wishlist']),
    ];
  });

  protected readonly results = computed<Item[]>(() => {
    const q = norm(this.query().trim());
    const x = this.i18n.x.bind(this.i18n);
    const cities: Item[] = this.data.destinations.map((d) => ({
      id: 'c-' + d.id, group: x('Destinations', 'الوجهات', 'Destinasi'), label: this.i18n.pick(d.name), hint: this.i18n.pick(d.country), icon: 'pin',
      go: () => { this.store.hotelSearch.update((s) => ({ ...s, city: d.id })); this.router.navigate(['/hotels/search']); },
    }));
    const hotels: Item[] = this.data.hotels.map((h) => ({
      id: 'h-' + h.id, group: x('Hotels', 'الفنادق', 'Hotel'), label: this.i18n.pick(h.name), hint: '★'.repeat(h.stars), icon: 'bed', go: () => this.router.navigate(['/hotels', h.slug]),
    }));
    const bookings: Item[] = this.store.bookings().map((b) => ({
      id: 'b-' + b.code, group: x('My bookings', 'حجوزاتي', 'Pesanan Saya'), label: this.i18n.pick(b.title), hint: b.code, icon: 'ticket', go: () => this.router.navigate(['/bookings', b.code]),
    }));
    if (!q) return [...this.pages().slice(0, 6), ...bookings.slice(0, 3)];
    const hit = (i: Item) => norm(i.label + ' ' + i.hint).includes(q);
    return [...this.pages().filter(hit), ...bookings.filter(hit).slice(0, 4), ...cities.filter(hit).slice(0, 4), ...hotels.filter(hit).slice(0, 6)];
  });

  constructor() {
    effect(() => {
      const open = this.palette.open();
      const el = this.dlg().nativeElement;
      if (open && !el.open) {
        this.query.set('');
        this.active.set(0);
        el.showModal();
        queueMicrotask(() => this.input().nativeElement.focus());
      } else if (!open && el.open) el.close();
    });
  }

  protected run(item: Item) {
    this.palette.open.set(false);
    item.go();
  }

  protected onKey(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.palette.open.update((v) => !v);
      return;
    }
    if (!this.palette.open()) return;
    const n = this.results().length;
    if (e.key === 'ArrowDown') { e.preventDefault(); this.active.set((this.active() + 1) % Math.max(n, 1)); this.scrollActive(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.active.set((this.active() - 1 + n) % Math.max(n, 1)); this.scrollActive(); }
    else if (e.key === 'Enter' && n) { e.preventDefault(); this.run(this.results()[this.active()]); }
  }

  private scrollActive() {
    queueMicrotask(() => document.getElementById('pal-' + this.active())?.scrollIntoView({ block: 'nearest' }));
  }
}
