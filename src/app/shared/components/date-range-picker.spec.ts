import { TestBed } from '@angular/core/testing';
import { addDays, isoDate } from '../../core/services/booking-store.service';
import { DateRangePicker } from './date-range-picker';

describe('DateRangePicker', () => {
  const setup = (inputs: Record<string, unknown> = {}) => {
    localStorage.clear();
    const fixture = TestBed.createComponent(DateRangePicker);
    const start = isoDate(5);
    fixture.componentRef.setInput('start', start);
    fixture.componentRef.setInput('end', addDays(start, 2));
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    return { picker: fixture.componentInstance as any, start };
  };

  it('picks start then end, keeping the end at least minGap after the start', () => {
    const { picker, start } = setup();
    picker.openAt('start');
    picker.pick(addDays(start, 10));
    expect(picker.start()).toBe(addDays(start, 10));
    expect(picker.end()).toBe(addDays(start, 11));
    expect(picker.isOpen()).toBe(true);
    picker.pick(addDays(start, 14));
    expect(picker.end()).toBe(addDays(start, 14));
    expect(picker.isOpen()).toBe(false);
  });

  it('restarts the range when the second click is too early, and ignores past days', () => {
    const { picker, start } = setup();
    picker.openAt('end');
    picker.pick(addDays(start, 9));
    expect(picker.end()).toBe(addDays(start, 9));
    picker.openAt('end');
    picker.pick(addDays(start, -2));
    expect(picker.start()).toBe(addDays(start, -2));
    expect(picker.end()).toBe(addDays(start, 9));
    expect(picker.isOpen()).toBe(true);
    picker.pick(isoDate(-1));
    expect(picker.start()).toBe(addDays(start, -2));
  });

  it('allows a same-day return for flights and closes right away in single mode', () => {
    const flight = setup({ minGap: 0 });
    flight.picker.openAt('end');
    flight.picker.pick(flight.start);
    expect(flight.picker.end()).toBe(flight.start);
    const single = setup({ single: true });
    single.picker.openAt('start');
    single.picker.pick(addDays(single.start, 3));
    expect(single.picker.start()).toBe(addDays(single.start, 3));
    expect(single.picker.isOpen()).toBe(false);
  });
});
