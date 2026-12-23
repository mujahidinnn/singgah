import { Component } from '@angular/core';

@Component({
  selector: 'app-skeleton-card',
  host: { class: 'card flex flex-col gap-4 p-4 sm:flex-row', 'aria-hidden': 'true' },
  template: `
    <div class="skeleton h-40 sm:w-56"></div>
    <div class="flex-1 space-y-3"><div class="skeleton h-5 w-2/3"></div><div class="skeleton h-4 w-1/3"></div><div class="skeleton h-4 w-1/2"></div><div class="skeleton h-4 w-1/4"></div></div>
    <div class="space-y-3 sm:w-36"><div class="skeleton h-8"></div><div class="skeleton h-12"></div></div>
  `,
})
export class SkeletonCard {}
