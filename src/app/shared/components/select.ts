import { Component, ElementRef, computed, inject, input, model, signal, viewChild } from '@angular/core';
import { Icon } from './icon';

export interface SelectOption { value: string | number; label: string }

export const opts = (values: readonly (string | number)[]): SelectOption[] => values.map((v) => ({ value: v, label: String(v) }));

let uid = 0;

@Component({
  selector: 'app-select',
  imports: [Icon],
  host: { class: 'relative block', '(document:click)': 'outside($event)', '(keydown)': 'key($event)' },
  template: `
    <button #btn type="button" class="flex w-full items-center justify-between gap-2 text-start disabled:cursor-not-allowed disabled:opacity-50"
      [class]="variant() === 'field' ? 'field' : variant() === 'compact' ? 'rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm hover:border-brand' : 'min-h-11 rounded-xl px-2 py-2 font-semibold hover:bg-brand-50'"
      aria-haspopup="listbox" [attr.aria-activedescendant]="isOpen() ? id + '-' + active() : null" [attr.aria-expanded]="isOpen()" [attr.aria-controls]="isOpen() ? id : null" [attr.aria-label]="buttonLabel()" [disabled]="disabled()" (click)="toggle()">
      <span class="min-w-0 flex-1 truncate" [class.text-slate-400]="!current()">{{ display() || current()?.label || placeholder() }}</span>
      <app-icon name="down" class="h-4 w-4 text-slate-500 transition" [class.rotate-180]="isOpen()" />
    </button>
    @if (isOpen()) {
      <div class="fixed inset-0 z-[60] bg-slate-900/50 sm:hidden" (click)="close()" aria-hidden="true"></div>
      <ul [id]="id" role="listbox" tabindex="-1" #list [attr.aria-label]="label() || null"
        class="fixed inset-x-0 bottom-0 z-[70] max-h-[60dvh] overflow-y-auto rounded-t-2xl bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl outline-none sm:absolute sm:inset-x-auto sm:bottom-auto sm:top-full sm:mt-1 sm:max-h-64 sm:min-w-full sm:w-max sm:max-w-[min(22rem,90vw)] sm:rounded-xl sm:border sm:border-slate-200 sm:p-1 sm:pb-1 sm:shadow-card"
        [class]="align() === 'end' ? 'sm:end-0' : 'sm:start-0'">
        @for (o of options(); track o.value; let i = $index) {
          <li role="option" [id]="id + '-' + i" [attr.aria-selected]="o.value === value()"
            class="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm sm:min-h-9"
            [class]="i === active() ? 'bg-brand-50 text-brand' : 'hover:bg-slate-50'" [class.font-bold]="o.value === value()"
            (click)="pick(o)" (mouseenter)="active.set(i)">
            <span>{{ o.label }}</span>
            @if (o.value === value()) { <app-icon name="check" class="h-4 w-4 text-brand" /> }
          </li>
        }
      </ul>
    }
  `,
})
export class Select {
  readonly options = input.required<SelectOption[]>();
  readonly value = model<string | number>('');
  readonly label = input('');
  readonly placeholder = input('');
  readonly disabled = input(false);
  readonly variant = input<'field' | 'compact' | 'ghost'>('field');
  readonly align = input<'start' | 'end'>('start');
  readonly display = input('');

  protected readonly id = `sel-${uid++}`;
  protected readonly isOpen = signal(false);
  protected readonly active = signal(0);
  private readonly btn = viewChild.required<ElementRef<HTMLButtonElement>>('btn');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private typed = '';
  private typedAt = 0;
  protected readonly buttonLabel = computed(() => {
    const shown = this.display() || this.current()?.label || '';
    return this.label() ? (shown ? `${this.label()}: ${shown}` : this.label()) : null;
  });
  protected readonly current = computed(() => this.options().find((o) => o.value === this.value()));

  protected toggle() {
    if (this.isOpen()) return this.close();
    this.active.set(Math.max(0, this.options().findIndex((o) => o.value === this.value())));
    this.isOpen.set(true);
    setTimeout(() => this.host.querySelector<HTMLElement>(`#${this.id}-${this.active()}`)?.scrollIntoView({ block: 'nearest' }));
  }

  protected close(focus = false) {
    this.isOpen.set(false);
    if (focus) this.btn().nativeElement.focus();
  }

  protected pick(o: SelectOption) {
    this.value.set(o.value);
    this.close(true);
  }

  protected outside(event: Event) {
    if (this.isOpen() && !event.composedPath().includes(this.host)) this.close();
  }

  protected key(e: KeyboardEvent) {
    const list = this.options();
    const move = (i: number) => {
      this.active.set(Math.min(list.length - 1, Math.max(0, i)));
      this.host.querySelector<HTMLElement>(`#${this.id}-${this.active()}`)?.scrollIntoView({ block: 'nearest' });
    };
    if (!this.isOpen()) {
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); this.toggle(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); move(this.active() + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(this.active() - 1); }
    else if (e.key === 'Home') { e.preventDefault(); move(0); }
    else if (e.key === 'End') { e.preventDefault(); move(list.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.pick(list[this.active()]); }
    else if (e.key === 'Escape') { e.stopPropagation(); this.close(true); }
    else if (e.key === 'Tab') this.close();
    else if (e.key.length === 1) {
      const now = Date.now();
      this.typed = now - this.typedAt > 700 ? e.key.toLowerCase() : this.typed + e.key.toLowerCase();
      this.typedAt = now;
      const i = list.findIndex((o) => o.label.toLowerCase().startsWith(this.typed));
      if (i >= 0) move(i);
    }
  }
}
