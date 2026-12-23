import { Destination } from '../models/hotel.model';

const WIDTHS = [400, 640, 960, 1600];
const bucket = (w: number) => WIDTHS.find((x) => x >= w) ?? WIDTHS[WIDTHS.length - 1];
export const photo = (id: string, w = 640) => `photos/${id}-${bucket(w)}.webp`;

export const thumb = (url: string, w: number) => url.replace(/-\d+\.webp$/, `-${bucket(w)}.webp`);

const country = {
  sa: { en: 'Saudi Arabia', ar: 'المملكة العربية السعودية' },
  ae: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
  tr: { en: 'Turkey', ar: 'تركيا' },
  id: { en: 'Indonesia', ar: 'إندونيسيا' },
  eg: { en: 'Egypt', ar: 'مصر' },
};

export const DESTINATIONS: Destination[] = [
  { id: 'bali', name: { en: 'Bali', ar: 'بالي' }, country: country.id, image: photo('1537996194471-e657df975ab4'), propertyCount: 4120, startingPrice: 160, popular: true },
  { id: 'jakarta', name: { en: 'Jakarta', ar: 'جاكرتا' }, country: country.id, image: photo('1555899434-94d1368aa7af'), propertyCount: 2890, startingPrice: 290, popular: true },
  { id: 'yogyakarta', name: { en: 'Yogyakarta', ar: 'يوغياكارتا' }, country: country.id, image: photo('1596402184320-417e7178b2cd'), propertyCount: 1760, startingPrice: 125, popular: true },
  { id: 'bandung', name: { en: 'Bandung', ar: 'باندونغ' }, country: country.id, image: photo('1559628233-100c798642d4'), propertyCount: 1130, startingPrice: 150, popular: true },
  { id: 'lombok', name: { en: 'Lombok', ar: 'لومبوك' }, country: country.id, image: photo('1590523278191-995cbcda646b'), propertyCount: 840, startingPrice: 190, popular: false },
  { id: 'labuan-bajo', name: { en: 'Labuan Bajo', ar: 'لابوان باجو' }, country: country.id, image: photo('1570789210967-2cac24afeb00'), propertyCount: 410, startingPrice: 300, popular: false },
  { id: 'makkah', name: { en: 'Makkah', ar: 'مكة المكرمة' }, country: country.sa, image: photo('1565552645632-d725f8bfc19a'), propertyCount: 1240, startingPrice: 189, popular: false },
  { id: 'dubai', name: { en: 'Dubai', ar: 'دبي' }, country: country.ae, image: photo('1512453979798-5ea266f8880c'), propertyCount: 2310, startingPrice: 245, popular: false },
  { id: 'riyadh', name: { en: 'Riyadh', ar: 'الرياض' }, country: country.sa, image: photo('1586724237569-f3d0c1dee8c6'), propertyCount: 980, startingPrice: 210, popular: false },
  { id: 'jeddah', name: { en: 'Jeddah', ar: 'جدة' }, country: country.sa, image: photo('1578895101408-1a36b834405b'), propertyCount: 760, startingPrice: 175, popular: false },
  { id: 'istanbul', name: { en: 'Istanbul', ar: 'إسطنبول' }, country: country.tr, image: photo('1524231757912-21f4fe3a7200'), propertyCount: 3120, startingPrice: 160, popular: false },
  { id: 'cairo', name: { en: 'Cairo', ar: 'القاهرة' }, country: country.eg, image: photo('1572252009286-268acec5ca0a'), propertyCount: 1450, startingPrice: 120, popular: false },
];

export const heroBg = (id: string) => `linear-gradient(rgba(8,99,106,.45), rgba(5,47,51,.82)), url(${photo(id, 1200)})`;
