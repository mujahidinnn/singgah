import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Palette {
  readonly open = signal(false);
}
