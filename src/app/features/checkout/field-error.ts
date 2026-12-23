import { Component, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { switchMap } from 'rxjs';
import { TranslationKey } from '../../core/services/translations';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-field-error',
  imports: [TranslatePipe],
  template: `
    @if (changes() !== null && control().touched && control().invalid) {
      <span class="mt-1 block text-xs font-semibold text-red-600" role="alert">{{ message() | t }}</span>
    }
  `,
})
export class FieldError {
  readonly control = input.required<AbstractControl>();
  readonly message = input<TranslationKey>('error.required');
  protected readonly changes = toSignal(toObservable(this.control).pipe(switchMap((c) => c.events)));
}
