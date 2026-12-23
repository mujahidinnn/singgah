import { Component, computed, inject, input, signal } from '@angular/core';
import { Booking } from '../../core/models/booking.model';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { AirlineLogo } from '../../shared/components/airline-logo';
import { qrPath } from '../../shared/qr';

const ROWS = Array.from({ length: 12 }, (_, i) => 24 + i);
const COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

@Component({
  selector: 'app-flight-checkin',
  imports: [AirlineLogo],
  template: `
    @let f = flight();
    @if (f) {
      @if (f.checkedIn) {
        <div class="mt-3 space-y-3">
          <p class="flex items-center gap-2 text-xs font-bold text-emerald-700" role="status">{{ i18n.x('Checked in online', 'تم تسجيل الوصول', 'Sudah check-in online') }}</p>
          @for (p of passes(); track $index) {
            <article class="break-inside-avoid overflow-hidden rounded-2xl border border-slate-300 bg-white text-sm shadow-sm [print-color-adjust:exact]" [attr.aria-label]="i18n.x('Boarding pass', 'بطاقة الصعود', 'Boarding pass') + ' ' + p.name">
              <div class="flex items-center justify-between gap-2 px-4 py-2 text-white" [style.background]="f.airline.color">
                <span class="flex items-center gap-2 font-extrabold"><app-airline-logo [airline]="f.airline" size="h-7 w-7" />{{ i18n.pick(f.airline.name) }}</span>
                <span class="text-xs font-bold uppercase tracking-wide">{{ i18n.x('Boarding pass', 'بطاقة الصعود', 'Boarding pass') }}</span>
              </div>
              <div class="flex items-stretch gap-3 p-4">
                <div class="min-w-0 flex-1 space-y-3">
                  <p class="truncate text-xs text-slate-500">{{ i18n.x('Passenger', 'المسافر', 'Penumpang') }}</p>
                  <p class="-mt-2 truncate font-extrabold">{{ p.name }}</p>
                  <p class="flex items-center gap-3 text-2xl font-extrabold" dir="ltr"><span>{{ f.from }}</span><span class="text-sm text-slate-400">→</span><span>{{ f.to }}</span></p>
                  <dl class="grid grid-cols-4 gap-2 text-xs">
                    <div><dt class="text-slate-500">{{ i18n.x('Flight', 'الرحلة', 'Penerbangan') }}</dt><dd class="font-bold" dir="ltr">{{ f.number }}</dd></div>
                    <div><dt class="text-slate-500">{{ i18n.x('Gate', 'البوابة', 'Gerbang') }}</dt><dd class="font-bold">{{ f.gate }}</dd></div>
                    <div><dt class="text-slate-500">{{ i18n.x('Boarding', 'الصعود', 'Boarding') }}</dt><dd class="font-bold" dir="ltr">{{ f.boarding }}</dd></div>
                    <div><dt class="text-slate-500">{{ i18n.x('Seat', 'المقعد', 'Kursi') }}</dt><dd class="font-mono text-base font-extrabold text-brand" dir="ltr">{{ p.seat }}</dd></div>
                  </dl>
                  <p class="text-xs text-slate-500">{{ i18n.date(f.date) }} · <span dir="ltr">{{ f.departure }}</span></p>
                </div>
                <div class="shrink-0 border-s-2 border-dashed border-slate-200 ps-3">
                  <svg class="h-24 w-24" role="img" [attr.aria-label]="'QR ' + p.seat" [attr.viewBox]="p.qr.box" shape-rendering="crispEdges"><path [attr.d]="p.qr.d" fill="#0f172a" /></svg>
                </div>
              </div>
            </article>
          }
        </div>
      } @else if (canCheckIn()) {
        @if (!open()) {
          <button type="button" class="btn-primary mt-3 w-full print:hidden sm:w-auto" (click)="start()">{{ i18n.x('Check in online and pick seats', 'تسجيل الوصول واختيار المقاعد', 'Check-in online dan pilih kursi') }}</button>
        } @else {
          <div [id]="'seats-' + leg()" tabindex="-1" class="mt-3 rounded-xl border border-sky-200 bg-sky-50 p-3 outline-none print:hidden" role="group" [attr.aria-label]="i18n.x('Choose seats', 'اختر المقاعد', 'Pilih kursi')">
            <p class="text-sm font-bold">{{ i18n.x('Choose seats', 'اختر المقاعد', 'Pilih kursi') }} ({{ picked().length }}/{{ pax() }})</p>
            <p class="text-xs text-slate-600">{{ i18n.x('Tap a seat to select it; the oldest pick is replaced when you choose more than the number of passengers.', 'اضغط على مقعد لاختياره.', 'Ketuk kursi untuk memilih; pilihan paling lama diganti bila melebihi jumlah penumpang.') }}</p>
            <div class="mt-2 overflow-x-auto" dir="ltr">
              <div class="mx-auto w-fit space-y-1">
                @for (r of rows; track r) {
                  <div class="flex items-center gap-1">
                    <span class="w-6 text-center text-[11px] text-slate-500">{{ r }}</span>
                    @for (c of cols; track c) {
                      @let id = '' + r + c;
                      <button type="button" class="h-8 w-8 rounded-md text-[11px] font-bold transition disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-400" [class]="picked().includes(id) ? 'bg-brand text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-brand-50'" [class.ms-4]="c === 'D'"
                        [disabled]="taken(id)" [attr.aria-pressed]="picked().includes(id)" [attr.aria-label]="i18n.x('Seat', 'المقعد', 'Kursi') + ' ' + id + (taken(id) ? ' ' + i18n.x('taken', 'محجوز', 'terisi') : '')" (click)="toggle(id)">{{ c }}</button>
                    }
                  </div>
                }
              </div>
            </div>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" class="btn-primary" [disabled]="picked().length !== pax()" (click)="confirm()">{{ i18n.x('Confirm check-in', 'تأكيد تسجيل الوصول', 'Konfirmasi check-in') }}</button>
              <button type="button" class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" (click)="open.set(false)">{{ i18n.x('Cancel', 'إلغاء', 'Batal') }}</button>
            </div>
          </div>
        }
      }
    }
  `,
})
export class FlightCheckin {
  readonly booking = input.required<Booking>();
  readonly leg = input.required<number>();
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  protected readonly rows = ROWS;
  protected readonly cols = COLS;
  protected readonly open = signal(false);
  protected readonly picked = signal<string[]>([]);
  protected readonly flight = computed(() => this.booking().detail?.flights?.[this.leg()]);
  protected readonly pax = computed(() => this.booking().detail?.passengers ?? 1);
  protected readonly canCheckIn = computed(() => !this.booking().cancelledAt && this.booking().date >= isoDate());
  private readonly own = computed(() => this.flight()?.seats ?? []);

  protected taken = (id: string) => !this.own().includes(id) && hash(`${this.booking().code}${this.leg()}${id}`) % 4 === 0;
  protected start() {
    this.picked.set([...this.own()]);
    this.open.set(true);
    setTimeout(() => document.getElementById('seats-' + this.leg())?.focus(), 0);
  }
  protected toggle(id: string) {
    this.picked.update((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-this.pax())));
  }
  protected confirm() {
    if (this.store.checkIn(this.booking().code, this.leg(), this.picked())) this.open.set(false);
  }
  protected readonly passes = computed(() => (this.flight()?.checkedIn ? this.own() : []).map((seat, i) => ({ seat, name: this.name(i), qr: qrPath(`${this.booking().code}|${this.leg()}|${i + 1}|${seat}`) })));
  private name(i: number) {
    const g = this.booking().guest;
    return i === 0 ? `${g.firstName} ${g.lastName}`.toUpperCase() : `${this.i18n.x('Passenger', 'المسافر', 'Penumpang')} ${i + 1}`;
  }
}
