import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';

@Pipe({ name: 'fdate', pure: false })
export class DateFormatPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);
  transform(iso: string | null | undefined): string {
    return iso ? this.i18n.date(iso) : '';
  }
}
