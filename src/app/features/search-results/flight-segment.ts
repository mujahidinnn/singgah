import { Component, computed, input } from '@angular/core';
import { Flight } from '../../core/models/flight.model';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-flight-segment',
  imports: [TranslatePipe],
  host: { class: 'flex items-center gap-3' },
  template: `
    <div class="text-center"><p class="text-lg font-extrabold" dir="ltr">{{ flight().departure }}</p><p class="text-xs text-slate-500">{{ flight().from }}</p></div>
    <div class="min-w-0 flex-1 text-center text-xs text-slate-500">
      <p>{{ 'duration' | t: { h: hours(), m: flight().durationMin % 60 } }}</p>
      <div class="relative my-1 h-px bg-slate-300">
        @if (flight().stops.length) { <span class="absolute start-1/2 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border-2 border-gold bg-white"></span> }
      </div>
      <p [class]="flight().stops.length ? 'text-slate-600' : 'font-bold text-success'">
        @if (flight().stops.length) { {{ 'oneStop' | t: { via: flight().stops[0] } }} } @else { {{ 'nonStop' | t }} }
      </p>
    </div>
    <div class="text-center"><p class="text-lg font-extrabold" dir="ltr">{{ flight().arrival }}</p><p class="text-xs text-slate-500">{{ flight().to }}</p></div>
  `,
})
export class FlightSegment {
  readonly flight = input.required<Flight>();
  protected readonly hours = computed(() => Math.floor(this.flight().durationMin / 60));
}
