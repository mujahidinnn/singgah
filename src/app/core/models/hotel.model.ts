export interface Localized { en: string; ar: string; id?: string }

export type CityId = 'makkah' | 'dubai' | 'riyadh' | 'jeddah' | 'istanbul' | 'cairo' | 'bali' | 'jakarta' | 'yogyakarta' | 'bandung' | 'lombok' | 'labuan-bajo';
export type Amenity = 'wifi' | 'pool' | 'spa' | 'parking' | 'gym' | 'restaurant' | 'shuttle';
export type PropertyType = 'hotel' | 'apartment' | 'resort';
export type MealPlan = 'room-only' | 'breakfast' | 'half-board';

export interface RateOption {
  id: string;
  meal: MealPlan;
  freeCancellation: boolean;
  price: number;
}

export interface Room {
  id: string;
  name: Localized;
  bed: Localized;
  sizeSqm: number;
  maxGuests: number;
  image: string;
  roomsLeft: number;
  rates: RateOption[];
}

export interface ReviewBreakdown { cleanliness: number; location: number; staff: number; value: number }

export interface Hotel {
  id: string;
  slug: string;
  city: CityId;
  name: Localized;
  address: Localized;
  stars: 3 | 4 | 5;
  type: PropertyType;
  landmark: Localized;
  distanceKm: number;
  distanceFromCenterKm: number;
  amenities: Amenity[];
  images: string[];
  rating: number;
  reviewCount: number;
  breakdown: ReviewBreakdown;
  originalPrice: number;
  topPick: boolean;
  location: { lat: number; lng: number };
  rooms: Room[];
}

export interface Destination {
  id: CityId;
  name: Localized;
  country: Localized;
  image: string;
  propertyCount: number;
  startingPrice: number;
  popular: boolean;
}
