import { Booking } from '../../core/models/booking.model';

export const KINDS = {
  hotel: { bg: 'bg-brand', tint: 'bg-brand-50', text: 'text-brand', label: 'tab.hotels', icon: 'bed' },
  flight: { bg: 'bg-sky-600', tint: 'bg-sky-50', text: 'text-sky-700', label: 'tab.flights', icon: 'plane' },
  car: { bg: 'bg-amber-600', tint: 'bg-amber-50', text: 'text-amber-700', label: 'nav.cars', icon: 'car' },
  train: { bg: 'bg-indigo-600', tint: 'bg-indigo-50', text: 'text-indigo-700', label: 'nav.trains', icon: 'train' },
  taxi: { bg: 'bg-rose-600', tint: 'bg-rose-50', text: 'text-rose-700', label: 'nav.transfers', icon: 'car' },
  tour: { bg: 'bg-violet-600', tint: 'bg-violet-50', text: 'text-violet-700', label: 'nav.tours', icon: 'palm' },
  guide: { bg: 'bg-emerald-700', tint: 'bg-emerald-50', text: 'text-emerald-800', label: 'nav.guides', icon: 'compass' },
} as const;

export const kindOf = (b: Booking) => KINDS[b.kind ?? 'hotel'];
