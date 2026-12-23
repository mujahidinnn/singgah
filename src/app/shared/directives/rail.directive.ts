import { Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';

@Directive({
  selector: '[appRail]',
  exportAs: 'appRail',
  host: { '(scroll)': 'update()', '(window:resize)': 'update()' },
})
export class Rail {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly i18n = inject(I18nService);
  readonly atStart = signal(true);
  readonly atEnd = signal(false);

  constructor() {
    afterNextRender(() => {
      this.update();
      new ResizeObserver(() => this.update()).observe(this.el);
    });
  }

  update() {
    const { scrollLeft, scrollWidth, clientWidth } = this.el;
    const pos = Math.abs(scrollLeft);
    this.atStart.set(pos <= 1);
    this.atEnd.set(pos + clientWidth >= scrollWidth - 1);
  }

  scroll(direction: 1 | -1) {
    const rtl = this.i18n.dir() === 'rtl' ? -1 : 1;
    this.el.scrollBy({ left: direction * rtl * this.el.clientWidth * 0.8, behavior: 'smooth' });
  }
}
