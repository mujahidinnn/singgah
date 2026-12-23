import { Component, computed, input } from '@angular/core';
import { TranslationKey } from '../../core/services/translations';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-rating-badge',
  imports: [TranslatePipe],
  host: { class: 'flex items-center gap-2' },
  template: `
    <span class="shrink-0 rounded-lg bg-brand px-2 py-1 text-sm font-extrabold text-white">{{ score().toFixed(1) }}</span>
    <span class="whitespace-nowrap text-xs">
      <strong class="block">{{ word() | t }}</strong>
      <span class="text-slate-500">{{ 'reviews' | t: { n: count() } }}</span>
    </span>
  `,
})
export class RatingBadge {
  readonly score = input.required<number>();
  readonly count = input.required<number>();
  protected readonly word = computed<TranslationKey>(() => {
    const s = this.score();
    return s >= 9 ? 'score.exceptional' : s >= 8.5 ? 'score.excellent' : s >= 8 ? 'score.veryGood' : 'score.good';
  });
}
