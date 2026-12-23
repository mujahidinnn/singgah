import { Injectable, effect, inject, signal } from '@angular/core';
import { I18nService } from './i18n.service';
import { load, save } from './storage';

export const CURRENCIES = ['IDR', 'USD', 'SAR', 'AED'] as const;
export type Currency = (typeof CURRENCIES)[number];

const RATES: Record<Currency, number> = { SAR: 1, USD: 1 / 3.75, AED: 0.979, IDR: 4350 };

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private readonly i18n = inject(I18nService);
  readonly currency = signal<Currency>(CURRENCIES.find((c) => c === load<string>('currency', 'IDR')) ?? 'IDR');

  constructor() {
    effect(() => save('currency', this.currency()));
  }

  convert(sar: number): number {
    return sar * RATES[this.currency()];
  }

  format(sar: number): string {
    if (this.currency() === 'SAR') {
      const n = new Intl.NumberFormat(this.i18n.locale(), { maximumFractionDigits: 0 }).format(sar);
      return this.i18n.lang() === 'ar' ? `${n}\u00A0\u20C1` : `\u20C1\u00A0${n}`;
    }
    return new Intl.NumberFormat(this.i18n.locale(), {
      style: 'currency',
      currency: this.currency(),
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(this.convert(sar));
  }
}
