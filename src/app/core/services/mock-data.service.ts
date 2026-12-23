import { Injectable } from '@angular/core';
import { DESTINATIONS } from '../data/destinations.mock';
import { AIRPORTS, flightsFor } from '../data/flights.mock';
import { HOTELS } from '../data/hotels.mock';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  readonly destinations = DESTINATIONS;
  readonly hotels = HOTELS;
  readonly airports = AIRPORTS;
  readonly flightsFor = flightsFor;

  hotelBySlug(slug: string) {
    return this.hotels.find((h) => h.slug === slug);
  }
}
