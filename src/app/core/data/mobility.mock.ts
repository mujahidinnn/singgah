import { Localized } from '../models/hotel.model';

const L = (en: string, ar: string): Localized => ({ en, ar });
const hash = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export interface CarLocation { id: string; name: Localized }
export const CAR_LOCATIONS: CarLocation[] = [
  { id: 'cgk', name: L('Jakarta – Soekarno-Hatta Airport', 'جاكرتا – مطار سوكارنو-هاتا') },
  { id: 'dps', name: L('Bali – Ngurah Rai Airport', 'بالي – مطار نغوراه راي') },
  { id: 'yia', name: L('Yogyakarta – International Airport', 'يوغياكارتا – المطار الدولي') },
  { id: 'bandung', name: L('Bandung – City centre', 'باندونغ – وسط المدينة') },
  { id: 'lop', name: L('Lombok – International Airport', 'لومبوك – المطار الدولي') },
  { id: 'ruh', name: L('Riyadh – King Khalid Airport', 'الرياض – مطار الملك خالد') },
  { id: 'jed', name: L('Jeddah – King Abdulaziz Airport', 'جدة – مطار الملك عبدالعزيز') },
  { id: 'makkah', name: L('Makkah – City centre', 'مكة المكرمة – وسط المدينة') },
  { id: 'madinah', name: L('Madinah – City centre', 'المدينة المنورة – وسط المدينة') },
  { id: 'dxb', name: L('Dubai – International Airport', 'دبي – المطار الدولي') },
  { id: 'cai', name: L('Cairo – International Airport', 'القاهرة – المطار الدولي') },
  { id: 'ist', name: L('Istanbul – Airport', 'إسطنبول – المطار') },
];

export type CarCategory = 'economy' | 'compact' | 'suv' | 'luxury' | 'van';
export interface Car {
  id: string; name: Localized; category: CarCategory; seats: number; bags: number; doors: number;
  automatic: boolean; pricePerDay: number; supplier: string; freeCancellation: boolean;
  image: string; credit: string;
}
const CARS: Car[] = [
  { id: 'c1', name: L('Kia Rio or similar', 'كيا ريو أو مشابه'), category: 'economy', seats: 5, bags: 2, doors: 4, automatic: true, pricePerDay: 95, supplier: 'Desert Wheels', freeCancellation: true, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/2018_Kia_Rio_%28YB%29_S_5-door_hatchback_%282018-08-06%29_02.jpg/960px-2018_Kia_Rio_%28YB%29_S_5-door_hatchback_%282018-08-06%29_02.jpg', credit: 'EurovisionNim, CC BY-SA 4.0' },
  { id: 'c2', name: L('Hyundai Accent or similar', 'هيونداي أكسنت أو مشابه'), category: 'economy', seats: 5, bags: 2, doors: 4, automatic: false, pricePerDay: 85, supplier: 'Swift Rent', freeCancellation: true, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/0_Hyundai_Accent_%28RB%29_1.jpg/960px-0_Hyundai_Accent_%28RB%29_1.jpg', credit: 'Benespit, CC BY-SA 4.0' },
  { id: 'c3', name: L('Kia Cerato or similar', 'كيا سيراتو أو مشابه'), category: 'compact', seats: 5, bags: 3, doors: 4, automatic: true, pricePerDay: 130, supplier: 'Gulf Drive', freeCancellation: true, image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/KIA_CERATO_SEDAN_%28LD%29_China_%282%29.jpg/960px-KIA_CERATO_SEDAN_%28LD%29_China_%282%29.jpg', credit: 'Dinkun Chen, CC BY-SA 4.0' },
  { id: 'c4', name: L('Hyundai Elantra or similar', 'هيونداي إلنترا أو مشابه'), category: 'compact', seats: 5, bags: 3, doors: 4, automatic: true, pricePerDay: 165, supplier: 'Desert Wheels', freeCancellation: false, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/2020_Hyundai_Elantra_Rear.jpg/960px-2020_Hyundai_Elantra_Rear.jpg', credit: 'Damian B Oh, CC BY-SA 4.0' },
  { id: 'c5', name: L('Kia Sportage or similar', 'كيا سبورتاج أو مشابه'), category: 'suv', seats: 5, bags: 4, doors: 5, automatic: true, pricePerDay: 220, supplier: 'Swift Rent', freeCancellation: true, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/%2723-%2725_Kia_Sportage.JPG/960px-%2723-%2725_Kia_Sportage.JPG', credit: 'Bull-Doser, public domain' },
  { id: 'c6', name: L('Nissan Patrol or similar', 'نيسان باترول أو مشابه'), category: 'suv', seats: 7, bags: 5, doors: 5, automatic: true, pricePerDay: 380, supplier: 'Gulf Drive', freeCancellation: false, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/2014_Nissan_Patrol_%28Y62%29_ST-L_wagon_%282015-08-07%29_01.jpg/960px-2014_Nissan_Patrol_%28Y62%29_ST-L_wagon_%282015-08-07%29_01.jpg', credit: 'OSX, public domain' },
  { id: 'c7', name: L('Mercedes C-Class or similar', 'مرسيدس الفئة C أو مشابه'), category: 'luxury', seats: 5, bags: 3, doors: 4, automatic: true, pricePerDay: 520, supplier: 'Prestige Cars', freeCancellation: true, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/2024_Mercedes-Benz_W206_C180_Avantgarde_in_Mojave_Silver%2C_front_right%2C_07-10-2024.jpg/960px-2024_Mercedes-Benz_W206_C180_Avantgarde_in_Mojave_Silver%2C_front_right%2C_07-10-2024.jpg', credit: 'Ethan Llamas, CC BY-SA 4.0' },
  { id: 'c8', name: L('Hyundai Staria or similar', 'هيونداي ستاريا أو مشابه'), category: 'van', seats: 9, bags: 6, doors: 5, automatic: true, pricePerDay: 340, supplier: 'Swift Rent', freeCancellation: true, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/0_Hyundai_Staria_3.jpg/960px-0_Hyundai_Staria_3.jpg', credit: 'Benespit, CC BY-SA 4.0' },
];
export const carsFor = (location: string): Car[] =>
  CARS.map((c) => ({ ...c, pricePerDay: Math.round((c.pricePerDay * (0.92 + (hash(location + c.id) % 17) / 100)) / 5) * 5 }));

export interface Station { id: string; name: Localized }
export const STATIONS: Station[] = [
  { id: 'jakarta', name: L('Jakarta (Gambir)', 'جاكرتا (غامبير)') },
  { id: 'bandung', name: L('Bandung', 'باندونغ') },
  { id: 'yogyakarta', name: L('Yogyakarta', 'يوغياكارتا') },
  { id: 'surabaya', name: L('Surabaya (Gubeng)', 'سورابايا (غوبينغ)') },
  { id: 'makkah', name: L('Makkah', 'مكة المكرمة') },
  { id: 'jeddah', name: L('Jeddah', 'جدة') },
  { id: 'madinah', name: L('Madinah', 'المدينة المنورة') },
  { id: 'riyadh', name: L('Riyadh', 'الرياض') },
  { id: 'dammam', name: L('Dammam', 'الدمام') },
  { id: 'cairo', name: L('Cairo', 'القاهرة') },
  { id: 'alexandria', name: L('Alexandria', 'الإسكندرية') },
];
const ROUTES: { pair: [string, string]; minutes: number; price: number; operator: string; code: string }[] = [
  { pair: ['jakarta', 'bandung'], minutes: 50, price: 45, operator: 'Nusa Cepat', code: 'NC' },
  { pair: ['jakarta', 'yogyakarta'], minutes: 500, price: 115, operator: 'Lintas Jawa', code: 'LJ' },
  { pair: ['yogyakarta', 'surabaya'], minutes: 290, price: 80, operator: 'Lintas Jawa', code: 'LJ' },
  { pair: ['bandung', 'yogyakarta'], minutes: 400, price: 70, operator: 'Lintas Jawa', code: 'LJ' },
  { pair: ['makkah', 'jeddah'], minutes: 65, price: 70, operator: 'Hijaz Rail', code: 'HR' },
  { pair: ['jeddah', 'madinah'], minutes: 125, price: 120, operator: 'Hijaz Rail', code: 'HR' },
  { pair: ['makkah', 'madinah'], minutes: 150, price: 175, operator: 'Hijaz Rail', code: 'HR' },
  { pair: ['riyadh', 'dammam'], minutes: 180, price: 95, operator: 'Gulf Line', code: 'GL' },
  { pair: ['cairo', 'alexandria'], minutes: 150, price: 45, operator: 'Nile Express', code: 'NE' },
];
export type TrainClass = 'economy' | 'business';
export interface Train {
  id: string; operator: string; number: string; from: string; to: string;
  departure: string; arrival: string; durationMin: number; cls: TrainClass; price: number;
}
const hhmm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function trainsFor(from: string, to: string, cls: TrainClass): Train[] {
  const route = ROUTES.find(({ pair }) => (pair[0] === from && pair[1] === to) || (pair[0] === to && pair[1] === from));
  if (!route) return [];
  const seed = hash(from + to);
  return Array.from({ length: 8 }, (_, i) => {
    const dep = 6 * 60 + i * 105 + (seed % 4) * 5;
    const base = route.price + ((seed + i * 13) % 5) * 5;
    return {
      id: `${route.code}${100 + i}-${from}-${to}-${cls}`, operator: route.operator, number: `${route.code} ${100 + ((seed + i * 7) % 800)}`,
      from, to, departure: hhmm(dep), arrival: hhmm(dep + route.minutes), durationMin: route.minutes, cls,
      price: cls === 'business' ? Math.round(base * 1.9) : base,
    };
  });
}
