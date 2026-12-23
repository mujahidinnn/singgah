import { Component, computed, input, model, signal } from '@angular/core';
import { Icon, IconName } from '../../shared/components/icon';

export interface Option { id: string; icon: IconName; title: string; subtitle: string; keywords: string; popular?: boolean }

@Component({
  selector: 'app-autocomplete',
  imports: [Icon],
  host: { class: 'relative block min-w-0', '(focusout)': 'blur($event)', '(keydown.escape)': 'isOpen.set(false)' },
  template: `
    <label class="block text-xs font-semibold text-slate-500">
      {{ label() }}
      <input #box class="field mt-1 text-sm text-slate-900" autocomplete="off" [placeholder]="placeholder()"
        [value]="isOpen() ? query() : (selected()?.title ?? '')" role="combobox" aria-autocomplete="list" [attr.aria-expanded]="isOpen()"
        (focus)="open()" (click)="open()" (input)="query.set(box.value); isOpen.set(true)" (keydown.enter)="enter($event)" />
    </label>
    @if (isOpen()) {
      <div class="absolute inset-x-0 top-full z-30 mt-1 max-h-72 min-w-64 overflow-auto rounded-xl border border-slate-200 bg-white py-2 shadow-xl" (mousedown)="$event.preventDefault()">
        @if (!query() && heading()) { <p class="px-4 pb-1 text-xs font-bold uppercase text-slate-400">{{ heading() }}</p> }
        @for (o of matches(); track o.id) {
          <button type="button" class="flex w-full items-center gap-3 px-4 py-2 text-start hover:bg-brand-50 focus:bg-brand-50" (click)="pick(o)">
            <app-icon [name]="o.icon" class="h-5 w-5 text-brand" />
            <span><span class="block text-sm font-bold">{{ o.title }}</span><span class="block text-xs text-slate-500">{{ o.subtitle }}</span></span>
          </button>
        } @empty {
          <p class="px-4 py-2 text-sm text-slate-500">{{ emptyText() }}</p>
        }
      </div>
    }
  `,
})
export class Autocomplete {
  readonly label = input.required<string>();
  readonly placeholder = input('');
  readonly heading = input('');
  readonly emptyText = input('');
  readonly options = input.required<Option[]>();
  readonly value = model.required<string>();

  protected readonly query = signal('');
  protected readonly isOpen = signal(false);
  protected readonly selected = computed(() => this.options().find((o) => o.id === this.value()));
  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q
      ? this.options().filter((o) => o.keywords.toLowerCase().includes(q))
      : this.options().filter((o) => o.popular !== false);
  });

  protected open() {
    if (!this.isOpen()) this.query.set('');
    this.isOpen.set(true);
  }
  protected pick(option: Option) {
    this.value.set(option.id);
    this.isOpen.set(false);
  }
  protected enter(event: Event) {
    const first = this.matches()[0];
    if (this.isOpen() && this.query() && first) {
      event.preventDefault();
      this.pick(first);
    }
  }
  protected blur(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.isOpen.set(false);
  }
}
