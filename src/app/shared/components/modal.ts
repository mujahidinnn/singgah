import { Component, ElementRef, inject, input, viewChild } from '@angular/core';
import { Icon } from './icon';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-modal',
  imports: [TranslatePipe, Icon],
  template: `
    <dialog #dialog [attr.aria-label]="heading()" [class]="bare() ? 'w-[min(94vw,56rem)] overflow-hidden' : (wide() === 'xl' ? 'w-[min(94vw,76rem)]' : wide() ? 'w-[min(92vw,36rem)]' : 'w-[min(92vw,26rem)]') + ' p-6'" class="rounded-2xl text-start shadow-card backdrop:bg-slate-900/60" (click)="backdrop($event)">
      @if (bare()) {
        <button type="button" class="absolute end-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full text-slate-500 hover:bg-slate-100" [attr.aria-label]="'close' | t" (click)="close()"><app-icon name="close" class="h-6 w-6" /></button>
      } @else {
        <div class="mb-4 flex items-start justify-between gap-4">
          <h2 class="text-lg font-extrabold leading-10">{{ heading() }}</h2>
          <button type="button" class="-me-[14px] grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-slate-100" [attr.aria-label]="'close' | t" (click)="close()"><app-icon name="close" class="h-6 w-6" /></button>
        </div>
      }
      <ng-content />
    </dialog>
  `,
})
export class Modal {
  readonly heading = input.required<string>();
  readonly wide = input<boolean | 'xl'>(false);
  readonly bare = input(false);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open() {
    this.dialog().nativeElement.showModal();
  }
  close() {
    this.dialog().nativeElement.close();
  }
  protected backdrop(event: Event) {
    if (event.target === this.dialog().nativeElement) this.close();
  }
}
