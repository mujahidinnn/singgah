import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'details[appDropdown]',
  host: { '(document:click)': 'onClick($event)', '(keydown.escape)': 'close()', '(click)': 'inside($event)' },
})
export class Dropdown {
  private readonly el = inject<ElementRef<HTMLDetailsElement>>(ElementRef).nativeElement;
  protected onClick(event: Event) {
    if (!event.composedPath().includes(this.el)) this.close();
  }
  protected inside(event: Event) {
    if ((event.target as HTMLElement).closest('a, [data-close]')) this.close();
  }
  close() {
    this.el.open = false;
  }
}
