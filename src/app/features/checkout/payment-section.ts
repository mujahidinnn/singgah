import { Component, computed, inject, input, model } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { PaymentMethod } from '../../core/models/booking.model';
import { I18nService } from '../../core/services/i18n.service';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { FieldError } from './field-error';
import { CardForm } from './forms';
import { digits } from './validators';

@Component({
  selector: 'app-payment-section',
  imports: [ReactiveFormsModule, FieldError, TranslatePipe, CurrencyConvertPipe],
  host: { class: 'card block p-5' },
  templateUrl: './payment-section.html',
})
export class PaymentSection {
  private readonly i18n = inject(I18nService);
  readonly form = input.required<CardForm>();
  readonly total = input.required<number>();
  readonly method = model.required<PaymentMethod>();

  protected readonly methods = [
    { id: 'card', key: 'pay.card', logos: ['visa.png', 'mastercard.png', 'amex.png'] }, { id: 'qris', key: 'pay.qris', logos: ['qris.svg'] },
    { id: 'ewallet', key: 'pay.ewallet', logos: ['ewallet.svg'] }, { id: 'va', key: 'pay.va', logos: ['va.svg'] },
    { id: 'installment', key: 'pay.installment', logos: ['installment.svg'] },
  ] as const;

  private readonly card = toSignal(toObservable(this.form).pipe(switchMap((f) => f.valueChanges.pipe(startWith(f.value)))));
  protected readonly preview = computed(() => {
    const { number = '', holder = '', expiry = '' } = this.card() ?? {};
    const d = digits(number);
    return {
      number: (d + '•'.repeat(Math.max(0, 16 - d.length))).replace(/(.{4})/g, '$1 ').trim(),
      holder: holder || this.i18n.t('card.holder'),
      expiry: expiry || 'MM/YY',
      brand: d.startsWith('4') ? 'VISA' : /^(5[1-5]|2[2-7])/.test(d) ? 'Mastercard' : '',
    };
  });

  protected readonly installments = computed(() => {
    const part = Math.floor((this.total() / 4) * 100) / 100;
    return [part, part, part, Math.round((this.total() - part * 3) * 100) / 100];
  });

  protected formatNumber() {
    const control = this.form().controls.number;
    control.setValue(digits(control.value).replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim());
  }
  protected formatExpiry() {
    const control = this.form().controls.expiry;
    const d = control.value.replace(/\D/g, '').slice(0, 4);
    control.setValue(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
  }
}
