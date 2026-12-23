import { Pipe, PipeTransform, inject } from '@angular/core';
import { CurrencyService } from '../../core/services/currency.service';

@Pipe({ name: 'price', pure: false })
export class CurrencyConvertPipe implements PipeTransform {
  private readonly money = inject(CurrencyService);
  transform(sar: number): string {
    return this.money.format(sar);
  }
}
