import { Component } from '@angular/core';

@Component({
  selector: 'app-logo',
  host: { class: 'inline-flex items-center gap-2', role: 'img', 'aria-label': 'Singgah' },
  template: `
    <svg viewBox="0 0 40 40" class="h-8 w-8 shrink-0 sm:h-9 sm:w-9" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0a7a80" />
      <path d="M20 7.5c-5.5 0-9.5 4.2-9.5 9.4 0 6.6 7.6 13.4 8.6 14.2a1.4 1.4 0 0 0 1.8 0c1-.8 8.6-7.6 8.6-14.2 0-5.2-4-9.4-9.5-9.4Z" fill="#fff" />
      <path d="M14.6 18 20 13.2l5.4 4.8v5.2a.8.8 0 0 1-.8.8h-3.2v-3.6h-2.8V24h-3.2a.8.8 0 0 1-.8-.8V18Z" fill="#E8590C" />
    </svg>
    <span class="text-xl font-extrabold lowercase leading-none tracking-tight text-brand-900 sm:text-2xl" dir="ltr">sing<span class="text-brand">gah</span></span>
  `,
})
export class Logo {}
