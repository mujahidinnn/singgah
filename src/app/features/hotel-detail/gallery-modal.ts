import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';
import { Icon } from '../../shared/components/icon';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-gallery',
  imports: [Icon, TranslatePipe],
  host: { class: 'block' },
  template: `
    <div class="grid h-64 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl sm:h-96">
      @for (src of images().slice(0, 5); track $index; let i = $index) {
        <button type="button" class="relative bg-slate-200" [class]="i === 0 ? 'col-span-4 row-span-2 sm:col-span-2' : 'hidden sm:block'" [attr.aria-label]="i === 4 && images().length > 5 ? ('morePhotos' | t: { n: images().length - 5 }) : ('photo' | t: { n: i + 1 })" (click)="open(i)">
          <img [src]="src" [alt]="alt()" class="absolute inset-0 h-full w-full object-cover" />
          @if (i === 4 && images().length > 5) {
            <span class="absolute inset-0 grid place-items-center bg-black/55 font-extrabold text-white">{{ 'morePhotos' | t: { n: images().length - 5 } }}</span>
          }
        </button>
      }
    </div>
    <button type="button" class="py-3 text-sm font-bold text-brand sm:hidden" (click)="open(0)">{{ 'morePhotos' | t: { n: images().length - 1 } }}</button>

    <dialog #box class="m-0 h-full max-h-none w-full max-w-none bg-black/95 p-4 text-white" (keydown.arrowleft)="step(i18n.dir() === 'rtl' ? 1 : -1)" (keydown.arrowright)="step(i18n.dir() === 'rtl' ? -1 : 1)">
      <div class="flex h-full flex-col">
        <div class="flex items-center justify-between">
          <span dir="ltr">{{ index() + 1 }} / {{ images().length }}</span>
          <button type="button" class="grid h-11 w-11 place-items-center rounded-full bg-white/15" [attr.aria-label]="'close' | t" (click)="box.close()"><app-icon name="close" class="h-5 w-5" /></button>
        </div>
        <div class="flex min-h-0 flex-1 items-center gap-2">
          <button type="button" class="h-11 w-11 shrink-0 rounded-full bg-white/15 p-2" [attr.aria-label]="'prev' | t" (click)="step(-1)"><app-icon name="chevron" class="h-full w-full rotate-180 rtl:rotate-0" /></button>
          <img [src]="images()[index()]" [alt]="alt()" class="h-full min-w-0 flex-1 object-contain" />
          <button type="button" class="h-11 w-11 shrink-0 rounded-full bg-white/15 p-2" [attr.aria-label]="'next' | t" (click)="step(1)"><app-icon name="chevron" class="h-full w-full rtl:rotate-180" /></button>
        </div>
      </div>
    </dialog>
  `,
})
export class Gallery {
  protected readonly i18n = inject(I18nService);
  readonly images = input.required<string[]>();
  readonly alt = input('');
  protected readonly index = signal(0);
  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  protected open(i: number) {
    this.index.set(i);
    this.box().nativeElement.showModal();
  }
  protected step(delta: number) {
    const n = this.images().length;
    this.index.update((i) => (i + delta + n) % n);
  }
}
