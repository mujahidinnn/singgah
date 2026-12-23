import { Component, ElementRef, computed, inject, input, model, signal } from '@angular/core';
import { addDays, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { TranslationKey } from '../../core/services/translations';
import { TranslatePipe } from '../pipes/translate.pipe';
import { Icon } from './icon';

const MONTH_W = 288;
const POPOVER_H = 440;
const monthOf = (iso: string) => iso.slice(0, 7) + '-01';
const shiftMonth = (first: string, by: number) => {
  const [y, m] = first.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 10);
};

@Component({
  selector: 'app-date-range-picker',
  imports: [TranslatePipe, Icon],
  host: {
    class: 'relative block',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close(true)',
    '(window:resize)': 'place()',
    '(window:scroll)': 'place()',
  },
  templateUrl: './date-range-picker.html',
})
export class DateRangePicker {
  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly start = model.required<string>();
  readonly end = model('');
  readonly single = input(false);
  readonly showNights = input(false);
  readonly minGap = input(1);
  readonly startLabel = input<TranslationKey>('checkIn');
  readonly endLabel = input<TranslationKey>('checkOut');

  protected readonly today = isoDate();
  protected readonly isOpen = signal(false);
  protected readonly picking = signal<'start' | 'end'>('start');
  protected readonly hover = signal('');
  protected readonly view = signal(monthOf(this.today));
  protected readonly focusDate = signal(this.today);
  protected readonly monthCount = signal(2);
  protected readonly position = signal<{ left: number; top?: number; bottom?: number; maxHeight: number }>({ left: 0, maxHeight: 400 });

  protected readonly nights = computed(() => Math.round((Date.parse(this.end()) - Date.parse(this.start())) / 86_400_000));

  private fmt(options: Intl.DateTimeFormatOptions) {
    return new Intl.DateTimeFormat(this.i18n.locale(), { timeZone: 'UTC', ...options });
  }
  private readonly dateFmt = computed(() => this.fmt({ day: 'numeric', month: 'short', year: 'numeric' }));
  private readonly weekdayFmt = computed(() => this.fmt({ weekday: 'long' }));
  private readonly longFmt = computed(() => this.fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  private readonly titleFmt = computed(() => this.fmt({ month: 'long', year: 'numeric' }));
  protected text = (iso: string) => this.dateFmt().format(new Date(iso));
  protected weekday = (iso: string) => this.weekdayFmt().format(new Date(iso));
  protected fullText = (iso: string) => this.longFmt().format(new Date(iso));

  protected readonly weekdays = computed(() => {
    const fmt = this.fmt({ weekday: 'short' });
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2024, 0, 7 + i))));
  });

  protected readonly months = computed(() =>
    Array.from({ length: this.monthCount() }, (_, i) => {
      const first = shiftMonth(this.view(), i);
      const [y, m] = first.split('-').map(Number);
      const blanks = new Date(first).getUTCDay();
      const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
      return {
        key: first,
        title: this.titleFmt().format(new Date(first)),
        cells: [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, d) => addDays(first, d))] as (string | null)[],
      };
    }));

  protected readonly canGoBack = computed(() => this.view() > monthOf(this.today));

  private readonly shownEnd = computed(() => {
    const hover = this.hover();
    return !this.single() && this.picking() === 'end' && hover >= addDays(this.start(), this.minGap()) ? hover : this.end();
  });

  protected isEdge(date: string) {
    return date === this.start() || (!this.single() && date === this.shownEnd());
  }
  protected band(date: string) {
    if (this.single()) return '';
    const [s, e] = [this.start(), this.shownEnd()];
    if (e <= s) return '';
    if (date === s) return 'bg-brand-50 rounded-s-full';
    if (date === e) return 'bg-brand-50 rounded-e-full';
    return date > s && date < e ? 'bg-brand-50' : '';
  }

  protected openAt(which: 'start' | 'end') {
    this.picking.set(this.single() ? 'start' : which);
    this.focusDate.set(which === 'end' && !this.single() ? this.end() : this.start());
    this.monthCount.set(innerWidth >= 768 ? 2 : 1);
    this.view.set(monthOf(this.focusDate() < this.today ? this.today : this.focusDate()));
    this.isOpen.set(true);
    const r = this.host.getBoundingClientRect();
    const missing = POPOVER_H - (innerHeight - r.bottom);
    if (missing > 0 && r.top - missing > 80) scrollBy({ top: missing, behavior: 'instant' });
    this.place();
  }

  protected pick(date: string) {
    if (date < this.today) return;
    const earliestEnd = (from: string) => addDays(from, this.minGap());
    if (this.single()) {
      this.start.set(date);
      return this.close(true);
    }
    if (this.picking() === 'end' && date >= earliestEnd(this.start())) {
      this.end.set(date);
      return this.close(true);
    }
    this.start.set(date);
    if (this.end() < earliestEnd(date)) this.end.set(earliestEnd(date));
    this.picking.set('end');
    this.focusDate.set(date);
  }

  protected go(by: number) {
    const next = shiftMonth(this.view(), by);
    if (next >= monthOf(this.today)) this.view.set(next);
  }

  protected onGridKey(event: KeyboardEvent) {
    const rtl = this.i18n.dir() === 'rtl' ? -1 : 1;
    const step: Record<string, number> = { ArrowLeft: -rtl, ArrowRight: rtl, ArrowUp: -7, ArrowDown: 7 };
    let next = this.focusDate();
    if (event.key in step) next = addDays(next, step[event.key]);
    else if (event.key === 'PageDown' || event.key === 'PageUp') next = shiftMonth(monthOf(next), event.key === 'PageDown' ? 1 : -1).replace(/-01$/, next.slice(8));
    else return;
    event.preventDefault();
    if (next < this.today) return;
    this.focusDate.set(next);
    const last = shiftMonth(this.view(), this.monthCount() - 1);
    if (monthOf(next) < this.view()) this.view.set(monthOf(next));
    else if (monthOf(next) > last) this.view.set(shiftMonth(monthOf(next), 1 - this.monthCount()));
    setTimeout(() => this.host.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus());
  }

  protected close(refocus = false) {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.hover.set('');
    if (refocus) this.host.querySelector<HTMLElement>('button[aria-haspopup]')?.focus();
  }

  protected onDocumentClick(event: Event) {
    if (this.isOpen() && !event.composedPath().includes(this.host)) this.close();
  }

  protected place() {
    if (!this.isOpen()) return;
    const r = this.host.getBoundingClientRect();
    const width = this.monthCount() * MONTH_W + 32;
    const rtl = this.i18n.dir() === 'rtl';
    const left = Math.min(Math.max(8, rtl ? r.right - width : r.left), innerWidth - width - 8);
    const below = innerHeight - r.bottom - 12;
    const above = r.top - 12;
    this.position.set(below >= POPOVER_H - 40 || below >= above
      ? { left, top: r.bottom + 4, maxHeight: Math.max(below, 240) }
      : { left, bottom: innerHeight - r.top + 4, maxHeight: Math.max(above, 240) });
  }
}
