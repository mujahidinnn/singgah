import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DICTIONARY } from './translations';
import { ID_DICT } from './id';
import { I18nService } from './i18n.service';

describe('I18nService (id)', () => {
  it('translates keys, inline text and Localized, falling back to English', () => {
    const i18n = TestBed.inject(I18nService);
    i18n.setLang('id');
    expect(i18n.t('nav.hotels')).toBe('Hotel');
    expect(i18n.t('nights', { n: 3 })).toBe('3 malam');
    expect(i18n.x('Search cars', 'x')).toBe('Cari mobil');
    expect(i18n.pick({ en: 'Cairo', ar: 'x' })).toBe('Kairo');
    expect(i18n.pick({ en: 'Unknown Hotel', ar: 'x' })).toBe('Unknown Hotel');
  });

  it('has an Indonesian string for every dictionary key', () => {
    const missing = Object.keys(DICTIONARY).filter((k) => !(k in ID_DICT));
    expect(missing).toEqual([]);
  });
});
