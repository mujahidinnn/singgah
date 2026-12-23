import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { Localized } from '../models/hotel.model';
import { DICTIONARY, TranslationKey } from './translations';
import { ID_DICT, ID_TEXT } from './id';
import { load, save } from './storage';

export type Lang = 'en' | 'ar' | 'id';
export const LANGS: { code: Lang; label: string; native: string }[] = [
  { code: 'id', label: 'ID', native: 'Bahasa Indonesia' },
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'ar', label: 'عربي', native: 'العربية' },
];
const LOCALES: Record<Lang, string> = { en: 'en-US', id: 'id-ID', ar: 'ar-SA-u-nu-latn-ca-gregory' };

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  readonly lang = signal<Lang>(LANGS.find((l) => l.code === load<string>('lang', 'id'))?.code ?? 'id');
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));
  readonly locale = computed(() => LOCALES[this.lang()]);

  constructor() {
    effect(() => {
      const root = this.document.documentElement;
      root.lang = this.lang();
      root.dir = this.dir();
      save('lang', this.lang());
    });
  }

  private raw(key: TranslationKey): string {
    const lang = this.lang();
    return lang === 'id' ? (ID_DICT[key] ?? DICTIONARY[key].en) : DICTIONARY[key][lang];
  }

  t(key: TranslationKey, params: Record<string, string | number> = {}): string {
    const isolate = this.lang() === 'ar';
    const text = this.raw(key).replace(/\{(\w+)\}/g, (m, name) => {
      const value = params[name];
      return value === undefined ? m : isolate ? `\u2068${value}\u2069` : String(value);
    });
    if (this.lang() === 'id') return text.replaceAll('[s]', '');
    return text.replace(/(?<![\d.,])1 (\w+)\[s\]/g, '1 $1').replaceAll('[s]', 's');
  }

  date(iso: string, lang: Lang = this.lang()): string {
    return this.dateFormat(lang).format(new Date(iso));
  }

  dateParts(iso: string, lang: Lang = this.lang()) {
    const locale = LOCALES[lang];
    const parts = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).formatToParts(new Date(iso));
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    return { day: get('day'), month: get('month'), year: get('year') };
  }

  dateRange(from: string, to: string, lang: Lang = this.lang()): string {
    return this.dateFormat(lang).formatRange(new Date(from), new Date(to));
  }

  private dateFormat(lang: Lang) {
    const locale = LOCALES[lang];
    return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  x(en: string, ar: string, id?: string): string {
    const lang = this.lang();
    return lang === 'ar' ? ar : lang === 'id' ? (id ?? ID_TEXT[en] ?? en) : en;
  }

  pick(value: Localized): string {
    const lang = this.lang();
    return lang === 'id' ? (value.id ?? ID_TEXT[value.en] ?? value.en) : value[lang];
  }
}
