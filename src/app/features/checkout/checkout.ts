import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking, PaymentMethod } from '../../core/models/booking.model';
import { BookingStore } from '../../core/services/booking-store.service';
import { CurrencyService } from '../../core/services/currency.service';
import { I18nService } from '../../core/services/i18n.service';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { cardForm, guestForm } from './forms';
import { GuestFormSection } from './guest-form';
import { PaymentSection } from './payment-section';
import { PriceSummaryCard } from './price-summary';
import { DateFormatPipe } from '../../shared/pipes/date-format.pipe';

@Component({
  imports: [RouterLink, GuestFormSection, PaymentSection, PriceSummaryCard, TranslatePipe, CurrencyConvertPipe, DateFormatPipe],
  templateUrl: './checkout.html',
})
export default class Checkout {
  protected readonly store = inject(BookingStore);
  protected readonly i18n = inject(I18nService);
  private readonly money = inject(CurrencyService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly guest = guestForm(this.store.user());
  readonly card = cardForm();
  readonly method = signal<PaymentMethod>('card');
  readonly booking = signal<Booking | null>(null);
  private readonly wantsPayment = signal(false);
  protected readonly step = computed(() => (this.booking() ? 3 : this.wantsPayment() ? 2 : 1));
  protected readonly steps = ['step.details', 'step.payment', 'step.confirmation'] as const;
  protected readonly requests = computed(() =>
    {
      const kind = this.store.selection()?.kind;
      return kind === 'flight' ? ['meal', 'wheelchair'] : kind === 'service' ? ['wheelchair'] : ['lateCheckIn', 'highFloor', 'quietRoom', 'wheelchair'];
    });
  protected readonly payLabel = computed(() => {
    const total = this.store.priceSummary()?.total ?? 0;
    return this.i18n.t('pay.now', { amount: this.money.format(this.method() === 'installment' ? total / 4 : total) });
  });

  toPayment() {
    this.guest.markAllAsTouched();
    if (this.guest.valid) this.goTo(true);
    else this.focusInvalid();
  }

  back() {
    this.goTo(false);
  }

  pay() {
    if (this.method() === 'card') {
      this.card.markAllAsTouched();
      if (this.card.invalid) return this.focusInvalid();
    }
    if (this.guest.invalid) return this.goTo(false);
    const booking = this.store.confirm(this.guest.getRawValue(), this.method());
    if (!booking) return;
    this.card.reset();
    this.booking.set(booking);
    scrollTo({ top: 0 });
  }

  private focusInvalid() {
    setTimeout(() => this.host.querySelector<HTMLElement>(':is(input, select).ng-invalid')?.focus());
  }

  private goTo(payment: boolean) {
    this.wantsPayment.set(payment);
    scrollTo({ top: 0 });
  }
}
