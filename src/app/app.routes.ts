import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home') },
  { path: 'hotels/search', loadComponent: () => import('./features/search-results/hotel-results') },
  { path: 'flights/search', loadComponent: () => import('./features/search-results/flight-results') },
  { path: 'hotels/:slug', loadComponent: () => import('./features/hotel-detail/hotel-detail') },
  { path: 'car-rental', loadComponent: () => import('./features/car-rental/car-rental') },
  { path: 'trains', loadComponent: () => import('./features/trains/trains') },
  { path: 'transfers', loadComponent: () => import('./features/services/transfers') },
  { path: 'guides', loadComponent: () => import('./features/services/guides') },
  { path: 'tours', loadComponent: () => import('./features/services/tours') },
  { path: 'wishlist', loadComponent: () => import('./features/wishlist/wishlist') },
  { path: 'bookings', loadComponent: () => import('./features/bookings/bookings') },
  { path: 'bookings/:code', loadComponent: () => import('./features/bookings/booking-detail') },
  { path: 'trips', loadComponent: () => import('./features/trips/trips') },
  { path: 'tracker', loadComponent: () => import('./features/tracker/tracker') },
  { path: 'checkout', loadComponent: () => import('./features/checkout/checkout') },
  { path: '**', loadComponent: () => import('./features/not-found/not-found'), data: { notFound: true } },
];
