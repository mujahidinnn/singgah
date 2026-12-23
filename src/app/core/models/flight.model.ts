import { Localized } from './hotel.model';

export type CabinClass = 'economy' | 'business' | 'first';
export type TripType = 'round-trip' | 'one-way' | 'multi-city';

export interface Airport { code: string; city: Localized; name: Localized }
export interface Airline { code: string; name: Localized; color: string }

export interface Flight {
  id: string;
  airline: Airline;
  number: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  durationMin: number;
  stops: string[];
  baggageKg: number;
  cabin: CabinClass;
  price: number;
  refundable: boolean;
}
