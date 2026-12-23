import { Component, computed, input } from '@angular/core';
import { Airline } from '../../core/models/flight.model';

const GLYPHS = [
  'M3 14 21 4l-4 16-5-6-4 3-1-5Z',
  'M4 17l8-11 8 11h-4.5L12 12l-3.5 5Z',
  'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
  'M12 3l9 9-9 9-9-9Zm0 5-4 4 4 4 4-4Z',
  'M5 18 9 6h3l-4 12Zm6 0 4-12h3l-4 12Z',
  'M12 4l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L12 16.4 7 19.2l1.2-5.6L4 9.8l5.6-.6Z',
];

const ORDER = ['GA', 'QG', 'ID', 'JT', 'QZ', 'SV', 'XY', 'EK', 'MS', 'TK'];

@Component({
  selector: 'app-airline-logo',
  host: { class: 'inline-grid shrink-0 place-items-center rounded-lg text-white', '[style.background]': 'airline().color', '[class]': 'size()', role: 'img', '[attr.aria-label]': 'airline().name.en' },
  template: `
    <svg viewBox="0 0 24 24" class="aspect-square w-1/2" aria-hidden="true"><path [attr.d]="glyph()" fill="currentColor" fill-rule="evenodd" /></svg>
    <span class="-mt-0.5 text-[9px] font-extrabold leading-none tracking-wide">{{ airline().code }}</span>
  `,
  styles: ':host { align-content: center; row-gap: 1px; }',
})
export class AirlineLogo {
  readonly airline = input.required<Airline>();
  readonly size = input('h-10 w-10');
  protected readonly glyph = computed(() => GLYPHS[ORDER.indexOf(this.airline().code) % GLYPHS.length] ?? GLYPHS[0]);
}
