import { AbstractControl, ValidationErrors } from '@angular/forms';

export const digits = (value: string) => value.replace(/[\s-]/g, '');

export function cardNumber(control: AbstractControl): ValidationErrors | null {
  const value = digits(control.value ?? '');
  if (!/^\d{13,19}$/.test(value)) return { card: true };
  const sum = [...value].reverse().reduce((total, char, i) => {
    const n = +char * (i % 2 ? 2 : 1);
    return total + (n > 9 ? n - 9 : n);
  }, 0);
  return sum % 10 ? { card: true } : null;
}

export function expiry(control: AbstractControl): ValidationErrors | null {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(control.value ?? '');
  if (!match) return { expiry: true };
  return new Date(2000 + +match[2], +match[1], 1) > new Date() ? null : { expiry: true };
}

export function phone(control: AbstractControl): ValidationErrors | null {
  return /^\d{7,12}$/.test(digits(control.value ?? '')) ? null : { phone: true };
}
