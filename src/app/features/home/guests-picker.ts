import { Component, computed, model } from '@angular/core';
import { Select, opts, SelectOption } from '../../shared/components/select';
import { RoomGuests } from '../../core/models/booking.model';
import { Dropdown } from '../../shared/directives/dropdown.directive';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-guests-picker',
  imports: [Select, Dropdown, TranslatePipe],
  host: { class: 'block min-w-0' },
  template: `
    <span class="block text-xs font-semibold text-slate-500">{{ 'guests' | t }}</span>
    <details appDropdown class="relative mt-1">
      <summary class="field cursor-pointer list-none truncate text-sm">{{ 'guests.summary' | t: { rooms: rooms().length, guests: total() } }}</summary>
      <div class="absolute end-0 top-full z-30 mt-1 max-h-96 w-72 overflow-auto rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
        @for (room of rooms(); track $index; let i = $index) {
          <div class="mb-3 border-b border-slate-100 pb-3">
            <div class="mb-2 flex justify-between">
              <strong class="text-sm">{{ 'room' | t: { n: i + 1 } }}</strong>
              @if (rooms().length > 1) { <button type="button" class="text-xs font-bold text-red-600" (click)="removeRoom(i)">{{ 'remove' | t }}</button> }
            </div>
            @for (row of rows; track row) {
              <div class="mb-2 flex items-center justify-between text-sm">
                <span>{{ row | t }}</span>
                <span class="flex items-center gap-3">
                  <button type="button" class="h-10 w-10 rounded-full border border-brand text-brand disabled:opacity-30" [attr.aria-label]="('decrease' | t) + ' ' + (row | t)"
                    [disabled]="count(room, row) <= (row === 'adults' ? 1 : 0)" (click)="step(i, row, -1)">−</button>
                  <output class="w-4 text-center font-bold">{{ count(room, row) }}</output>
                  <button type="button" class="h-10 w-10 rounded-full border border-brand text-brand disabled:opacity-30" [attr.aria-label]="('increase' | t) + ' ' + (row | t)"
                    [disabled]="count(room, row) >= (row === 'adults' ? 6 : 4)" (click)="step(i, row, 1)">+</button>
                </span>
              </div>
            }
            @for (age of room.childAges; track $index; let c = $index) {
              <label class="mb-1 flex items-center justify-between text-xs text-slate-500">
                {{ 'childAge' | t: { n: c + 1 } }}
                <app-select variant="compact" class="w-20" [label]="'childAge' | t: { n: c + 1 }" [options]="ageOpts" [value]="age" (valueChange)="setAge(i, c, +$any($event))" />
              </label>
            }
          </div>
        }
        @if (rooms().length < 4) { <button type="button" class="text-sm font-bold text-brand" (click)="addRoom()">+ {{ 'addRoom' | t }}</button> }
      </div>
    </details>
  `,
})
export class GuestsPicker {
  readonly rooms = model.required<RoomGuests[]>();
  protected readonly rows = ['adults', 'children'] as const;
  protected readonly ageOpts = opts(Array.from({ length: 18 }, (_, i) => i));
  protected readonly total = computed(() => this.rooms().reduce((n, r) => n + r.adults + r.childAges.length, 0));

  protected count(room: RoomGuests, row: 'adults' | 'children') {
    return row === 'adults' ? room.adults : room.childAges.length;
  }
  protected step(index: number, row: 'adults' | 'children', delta: 1 | -1) {
    this.patch(index, (r) =>
      row === 'adults'
        ? { ...r, adults: r.adults + delta }
        : { ...r, childAges: delta > 0 ? [...r.childAges, 8] : r.childAges.slice(0, -1) });
  }
  protected setAge(index: number, child: number, age: number) {
    this.patch(index, (r) => ({ ...r, childAges: r.childAges.map((a, i) => (i === child ? age : a)) }));
  }
  protected addRoom() {
    this.rooms.update((list) => [...list, { adults: 2, childAges: [] }]);
  }
  protected removeRoom(index: number) {
    this.rooms.update((list) => list.filter((_, i) => i !== index));
  }
  private patch(index: number, change: (room: RoomGuests) => RoomGuests) {
    this.rooms.update((list) => list.map((r, i) => (i === index ? change(r) : r)));
  }
}
