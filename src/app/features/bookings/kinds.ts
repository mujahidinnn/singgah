import { Booking } from '../../core/models/booking.model';

export const KINDS = {
  hotel: { bg: 'bg-brand', tint: 'bg-brand-50', text: 'text-brand', label: 'tab.hotels', icon: 'bed' },
  flight: { bg: 'bg-sky-700', tint: 'bg-sky-50', text: 'text-sky-800', label: 'tab.flights', icon: 'plane' },
  car: { bg: 'bg-stone-700', tint: 'bg-stone-100', text: 'text-stone-700', label: 'nav.cars', icon: 'car' },
  train: { bg: 'bg-indigo-600', tint: 'bg-indigo-50', text: 'text-indigo-700', label: 'nav.trains', icon: 'train' },
  taxi: { bg: 'bg-amber-700', tint: 'bg-amber-50', text: 'text-amber-800', label: 'nav.transfers', icon: 'taxi' },
  tour: { bg: 'bg-emerald-700', tint: 'bg-emerald-50', text: 'text-emerald-800', label: 'nav.tours', icon: 'palm' },
  guide: { bg: 'bg-violet-600', tint: 'bg-violet-50', text: 'text-violet-700', label: 'nav.guides', icon: 'guide' },
} as const;

export const kindOf = (b: Booking) => KINDS[b.kind ?? 'hotel'];
