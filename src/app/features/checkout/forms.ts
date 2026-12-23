import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Guest } from '../../core/models/booking.model';
import { cardNumber, expiry, phone } from './validators';

const text = (value: string, ...validators: ValidatorFn[]) =>
  new FormControl(value, { nonNullable: true, validators });

const name = [Validators.required, Validators.pattern(/.*\S.*/)];

export const guestForm = (user?: { phoneCode: string; phone: string } | null) => {
  return new FormGroup({
    title: text('Mr') as FormControl<Guest['title']>,
    firstName: text('', ...name),
    lastName: text('', ...name),
    email: text('', Validators.required, Validators.email),
    phoneCode: text(user?.phoneCode ?? '+62'),
    phone: text(user?.phone ?? '', Validators.required, phone),
    requests: new FormControl<string[]>([], { nonNullable: true }),
  });
};
export type GuestForm = ReturnType<typeof guestForm>;

export const cardForm = () =>
  new FormGroup({
    number: text('', cardNumber),
    holder: text('', ...name),
    expiry: text('', expiry),
    cvc: text('', Validators.required, Validators.pattern(/^\d{3,4}$/)),
  });
export type CardForm = ReturnType<typeof cardForm>;
