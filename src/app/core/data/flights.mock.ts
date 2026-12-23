import { Airline, Airport, CabinClass, Flight } from '../models/flight.model';

const airport = (code: string, en: string, ar: string, nameEn: string, nameAr: string): Airport =>
  ({ code, city: { en, ar }, name: { en: nameEn, ar: nameAr } });

export const AIRPORTS: Airport[] = [
  airport('CGK', 'Jakarta', 'جاكرتا', 'Soekarno-Hatta Intl.', 'مطار سوكارنو-هاتا الدولي'),
  airport('DPS', 'Bali', 'بالي', 'Ngurah Rai Intl.', 'مطار نغوراه راي الدولي'),
  airport('YIA', 'Yogyakarta', 'يوغياكارتا', 'Yogyakarta Intl.', 'مطار يوغياكارتا الدولي'),
  airport('BDO', 'Bandung', 'باندونغ', 'Husein Sastranegara', 'مطار حسين ساستراندغارا'),
  airport('LOP', 'Lombok', 'لومبوك', 'Lombok Intl.', 'مطار لومبوك الدولي'),
  airport('LBJ', 'Labuan Bajo', 'لابوان باجو', 'Komodo', 'مطار كومودو'),
  airport('RUH', 'Riyadh', 'الرياض', 'King Khalid Intl.', 'مطار الملك خالد الدولي'),
  airport('JED', 'Jeddah', 'جدة', 'King Abdulaziz Intl.', 'مطار الملك عبدالعزيز الدولي'),
  airport('DXB', 'Dubai', 'دبي', 'Dubai Intl.', 'مطار دبي الدولي'),
  airport('CAI', 'Cairo', 'القاهرة', 'Cairo Intl.', 'مطار القاهرة الدولي'),
  airport('IST', 'Istanbul', 'إسطنبول', 'Istanbul Airport', 'مطار إسطنبول'),
];

const AIRLINES: Airline[] = [
  { code: 'GA', name: { en: 'Garuda Indonesia', ar: 'غارودا إندونيسيا' }, color: '#0a5aa8' },
  { code: 'QG', name: { en: 'Citilink', ar: 'سيتي لينك' }, color: '#2e8b3d' },
  { code: 'ID', name: { en: 'Batik Air', ar: 'باتيك إير' }, color: '#b3261e' },
  { code: 'JT', name: { en: 'Lion Air', ar: 'ليون إير' }, color: '#d9480f' },
  { code: 'QZ', name: { en: 'AirAsia Indonesia', ar: 'إير آسيا إندونيسيا' }, color: '#e11d48' },
  { code: 'SV', name: { en: 'Saudia', ar: 'السعودية' }, color: '#0b6b4f' },
  { code: 'XY', name: { en: 'flynas', ar: 'طيران ناس' }, color: '#007a82' },
  { code: 'EK', name: { en: 'Emirates', ar: 'طيران الإمارات' }, color: '#c8102e' },
  { code: 'MS', name: { en: 'EgyptAir', ar: 'مصر للطيران' }, color: '#0a2a66' },
  { code: 'TK', name: { en: 'Turkish Airlines', ar: 'الخطوط التركية' }, color: '#b3001b' },
];

const IDN = new Set(['CGK', 'DPS', 'YIA', 'BDO', 'LOP', 'LBJ']);

const CABIN_FACTOR: Record<CabinClass, number> = { economy: 1, business: 3.2, first: 5.5 };

const hhmm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export function flightsFor(from: string, to: string, cabin: CabinClass): Flight[] {
  const known = (code: string) => AIRPORTS.some((a) => a.code === code);
  if (from === to || !known(from) || !known(to)) return [];
  const route = [...(from + to)].reduce((s, c) => s + c.charCodeAt(0), 0);
  const seed = [...(from + to)].reduce((s, c, i) => s + c.charCodeAt(0) * (i + 1), 0);
  const domestic = IDN.has(from) && IDN.has(to);
  return (domestic ? AIRLINES.slice(0, 5) : AIRLINES.slice(5)).map((airline, i) => {
    const stops = i % 3 === 2 ? [(domestic ? ['CGK', 'DPS', 'YIA'] : ['DXB', 'RUH', 'JED']).find((c) => c !== from && c !== to)!] : [];
    const departMin = 5 * 60 + i * 215 + (seed % 12) * 5;
    const durationMin = 95 + (route % 9) * 15 + i * 5 + stops.length * 140;
    return {
      id: `${airline.code}-${from}-${to}-${cabin}`,
      airline, from, to, stops, cabin, durationMin,
      number: `${airline.code}${100 + ((seed + i * 37) % 800)}`,
      departure: hhmm(departMin),
      arrival: hhmm(departMin + durationMin),
      baggageKg: cabin === 'economy' ? (i === 1 ? 20 : 25) : 40,
      price: Math.round((260 + (route % 7) * 35 + ((i * 83) % 190) - stops.length * 60) * CABIN_FACTOR[cabin]),
      refundable: i % 2 === 0,
    };
  });
}
