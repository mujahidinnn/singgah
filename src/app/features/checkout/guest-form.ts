import { I18nService } from '../../core/services/i18n.service';
import { TranslationKey } from '../../core/services/translations';
import { PHONE_CODES } from '../../core/data/phone-codes';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { Component, computed, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { FieldError } from './field-error';
import { GuestForm } from './forms';

@Component({
  selector: 'app-guest-form',
  imports: [Select, ReactiveFormsModule, FieldError, TranslatePipe],
  host: { class: 'card block p-5' },
  template: `
    <h2 class="mb-4 text-xl font-extrabold">{{ 'guest.title' | t }}</h2>
    <div [formGroup]="form()" class="grid grid-cols-1 gap-3 text-xs font-semibold text-slate-500 sm:grid-cols-2">
      <label class="sm:col-span-2">{{ 'guest.salutation' | t }}
        <app-select class="mt-1 block text-sm text-slate-900 sm:w-40" [label]="'guest.salutation' | t" [options]="titleOpts()" [value]="form().controls.title.value" (valueChange)="form().controls.title.setValue($any($event))" />
      </label>
      <label>{{ 'guest.first' | t }}
        <input class="field mt-1 text-sm text-slate-900" formControlName="firstName" autocomplete="given-name" />
        <app-field-error [control]="form().controls.firstName" />
      </label>
      <label>{{ 'guest.last' | t }}
        <input class="field mt-1 text-sm text-slate-900" formControlName="lastName" autocomplete="family-name" />
        <app-field-error [control]="form().controls.lastName" />
      </label>
      <label>{{ 'login.email' | t }}
        <input type="email" dir="ltr" class="field mt-1 text-sm text-slate-900" formControlName="email" autocomplete="email" />
        <app-field-error [control]="form().controls.email" message="error.email" />
      </label>
      <div>
        <span>{{ 'guest.phone' | t }}</span>
        <div class="mt-1 flex gap-2" dir="ltr">
          <app-select class="w-32 shrink-0 text-sm text-slate-900" [label]="'guest.phoneCode' | t" [options]="codes" [value]="form().controls.phoneCode.value" (valueChange)="form().controls.phoneCode.setValue($any($event))" />
          <input type="tel" class="field min-w-0 flex-1 text-sm text-slate-900" formControlName="phone" autocomplete="tel-national" [attr.aria-label]="'guest.phone' | t" />
        </div>
        <app-field-error [control]="form().controls.phone" message="error.phone" />
      </div>
      <fieldset class="sm:col-span-2">
        <legend class="mb-2 text-sm font-bold text-slate-900">{{ 'guest.requests' | t }}</legend>
        <div class="flex flex-wrap gap-3 text-sm">
          @for (request of requests(); track request) {
            <label class="flex items-center gap-2"><input type="checkbox" class="h-4 w-4 accent-brand" [checked]="form().controls.requests.value.includes(request)" (change)="toggle(request)" />{{ $any('request.' + request) | t }}</label>
          }
        </div>
      </fieldset>
    </div>
  `,
})
export class GuestFormSection {
  readonly form = input.required<GuestForm>();
  readonly requests = input<string[]>([]);
  protected readonly titles = ['Mr', 'Mrs', 'Ms'];
  protected readonly codes: SelectOption[] = PHONE_CODES.map((c) => ({ value: c.code, label: `${c.flag} ${c.code}` }));
  private readonly i18n = inject(I18nService);
  protected readonly titleOpts = computed(() => this.titles.map((t): SelectOption => ({ value: t, label: this.i18n.t(('guest.' + t) as TranslationKey) })));

  protected toggle(request: string) {
    const control = this.form().controls.requests;
    const list = control.value;
    control.setValue(list.includes(request) ? list.filter((r) => r !== request) : [...list, request]);
  }
}
