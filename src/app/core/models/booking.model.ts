import { Airline, CabinClass, Flight, TripType } from './flight.model';
import { CityId, Hotel, Localized, MealPlan, PropertyType, RateOption, Room } from './hotel.model';

export interface RoomGuests { adults: number; childAges: number[] }

export interface HotelSearch {
  city: CityId;
  checkIn: string;
  checkOut: string;
  rooms: RoomGuests[];
}

export interface FlightLeg { from: string; to: string; date: string }

export interface FlightSearch {
  tripType: TripType;
  legs: FlightLeg[];
  returnDate: string;
  passengers: number;
  cabin: CabinClass;
}

export interface HotelFilters {
  name: string;
  minPrice: number;
  maxPrice: number;
  stars: number[];
  types: PropertyType[];
  meals: MealPlan[];
  freeCancellation: boolean;
  minRating: number;
}

export type HotelSort = 'recommended' | 'price' | 'rating' | 'distance';
export type FlightSort = 'recommended' | 'price' | 'duration' | 'departure';

export interface Itinerary {
  id: string;
  segments: (Flight & { date: string })[];
  price: number;
}

export interface FlightFilters { directOnly: boolean; refundableOnly: boolean; airlines: string[] }

export interface ServiceItem {
  kind: 'service';
  service: 'car' | 'train' | 'taxi' | 'tour' | 'guide';
  title: Localized;
  detail: Localized;
  date: string;
  units: number;
  unitPrice: number;
}

export type Selection =
  | { kind: 'hotel'; hotel: Hotel; room: Room; rate: RateOption; stay: HotelSearch }
  | { kind: 'flight'; itinerary: Itinerary; passengers: number }
  | ServiceItem;

export type SelectionInput =
  | { kind: 'hotel'; hotel: Hotel; room: Room; rate: RateOption }
  | { kind: 'flight'; itinerary: Itinerary }
  | ServiceItem;

export interface PriceSummary {
  units: number;
  unitPrice: number;
  subtotal: number;
  discount: number;
  taxes: number;
  total: number;
  points?: number;
  pointsDiscount?: number;
}

export interface Guest {
  title: 'Mr' | 'Mrs' | 'Ms';
  firstName: string;
  lastName: string;
  email: string;
  phoneCode: string;
  phone: string;
  requests: string[];
}

export type PaymentMethod = 'card' | 'qris' | 'ewallet' | 'va' | 'installment';

export interface User { phoneCode: string; phone: string }

export interface BookingDetail {
  stay?: { roomNos: string[]; checkIn: string; checkOut: string; nights: number; rooms: RoomGuests[]; room: Localized; bed: Localized; meal: MealPlan; freeCancellation: boolean; address: Localized; stars: number; slug?: string; location?: { lat: number; lng: number } };
  flights?: { airline: Airline; durationMin: number; terminal: string; gate: string; boarding: string; seats: string[]; number: string; from: string; to: string; date: string; departure: string; arrival: string; cabin: CabinClass; baggageKg: number; stops: number; refundable: boolean; checkedIn?: boolean }[];
  passengers?: number;
  service?: { detail: Localized; units: number; info?: [string, string][] };
  price: PriceSummary;
  promo: string;
}

export interface Booking {
  code: string;
  kind?: 'hotel' | 'flight' | 'car' | 'train' | 'taxi' | 'tour' | 'guide';
  createdAt: string;
  title: Localized;
  date: string;
  guest: Guest;
  method: PaymentMethod;
  total: number;
  detail?: BookingDetail;
  cancelledAt?: string;
  cancelReason?: { code: string; note?: string };
  refund?: number;
  rescheduledFrom?: string;
  rescheduleFee?: number;
  review?: { rating: number; text?: string; at: string };
  pointsUsed?: number;
}

export const REASONS: [code: string, en: string, ar: string, id: string][] = [
  ['plans', 'My plans changed', 'تغيّرت خططي', 'Rencana saya berubah'],
  ['price', 'Found a better price', 'وجدت سعراً أفضل', 'Menemukan harga lebih murah'],
  ['details', 'Wrong date or details', 'تاريخ أو بيانات خاطئة', 'Salah tanggal atau data'],
  ['mistake', 'Booked by mistake', 'حجزت بالخطأ', 'Tidak sengaja memesan'],
  ['emergency', 'Sick or emergency', 'مرض أو ظرف طارئ', 'Sakit atau keadaan darurat'],
  ['other', 'Other reason', 'سبب آخر', 'Alasan lain'],
  ['none', 'I prefer not to say', 'أفضّل عدم الذكر', 'Saya tidak ingin memberi alasan'],
];
