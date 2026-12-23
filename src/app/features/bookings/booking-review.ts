import { Component, computed, inject, input, signal } from '@angular/core';
import { Booking } from '../../core/models/booking.model';
import { BookingStore, isoDate } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-booking-review',
  template: `
    @let b = booking();
    @if (b.review; as r) {
      <p class="text-gold text-lg" role="img" [attr.aria-label]="r.rating + '/5'">{{ '★'.repeat(r.rating) }}<span class="text-slate-300">{{ '★'.repeat(5 - r.rating) }}</span></p>
      @if (r.text) { <p class="mt-1 text-sm">“{{ r.text }}”</p> }
      <p class="mt-1 text-xs text-slate-500">{{ i18n.date(r.at.slice(0, 10)) }}</p>
    } @else if (canReview()) {
      <form class="space-y-3 print:hidden" (submit)="$event.preventDefault(); send()">
        <fieldset>
          <legend class="text-sm text-slate-600">{{ i18n.x('How was it?', 'كيف كانت التجربة؟', 'Bagaimana pengalamanmu?') }}</legend>
          <div class="mt-1 flex gap-1">
            @for (n of stars; track n) {
              <label class="cursor-pointer text-3xl leading-none transition" [class]="n <= (hover() || rating()) ? 'text-gold' : 'text-slate-300'" (mouseenter)="hover.set(n)" (mouseleave)="hover.set(0)">
                <input type="radio" name="rating-{{ b.code }}" class="peer sr-only" [value]="n" [checked]="rating() === n" (change)="rating.set(n)" />
                <span class="rounded peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand" aria-hidden="true">★</span>
                <span class="sr-only">{{ n }}/5</span>
              </label>
            }
          </div>
        </fieldset>
        <label class="block text-sm">
          <span class="text-slate-600">{{ i18n.x('Comment (optional)', 'تعليق (اختياري)', 'Komentar (opsional)') }}</span>
          <textarea class="field mt-1 w-full text-sm" rows="3" maxlength="300" [value]="text()" (input)="text.set($any($event.target).value)"></textarea>
        </label>
        <button type="submit" class="btn-primary" [disabled]="!rating()">{{ i18n.x('Submit review', 'إرسال التقييم', 'Kirim ulasan') }}</button>
      </form>
    }
  `,
})
export class BookingReview {
  readonly booking = input.required<Booking>();
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BookingStore);
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly rating = signal(0);
  protected readonly hover = signal(0);
  protected readonly text = signal('');
  protected readonly canReview = computed(() => !this.booking().cancelledAt && this.booking().date < isoDate());
  protected send() { this.store.review(this.booking().code, this.rating(), this.text()); }
}
