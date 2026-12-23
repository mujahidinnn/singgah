import { Booking, Guest, PriceSummary } from '../models/booking.model';
import { Localized } from '../models/hotel.model';

const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const pad = (n: number) => String(n).padStart(2, '0');
const minus = (hhmm: string, min: number) => {
  const t = (Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) - min + 1440) % 1440;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
};
const NAMES = ['Budi Santoso', 'Agus Pratama', 'Wayan Sudirta', 'Dewi Lestari', 'Rudi Hartono', 'Made Wirawan'];
const plate = (h: number) => `${['B', 'D', 'DK', 'AB', 'L', 'N'][h % 6]} ${1000 + (h >> 3) % 9000} ${'ABCDEFGHJKLMNPRSTU'[(h >> 5) % 18]}${'ABCDEFGHJKLMNPRSTU'[(h >> 9) % 18]}`;
const phone = (h: number) => `+62 812-${1000 + h % 9000}-${1000 + (h >> 7) % 9000}`;

export const roomNosFor = (code: string, rooms: number): string[] =>
  Array.from({ length: rooms }, (_, i) => String(100 * (1 + (hash(code) % 5)) + 1 + ((hash(code) >> 3) + i * 2) % 28));

export function legExtras(code: string, leg: number, from: string, departure: string, passengers: number) {
  const h = hash(`${code}${leg}`);
  const start = h % 4;
  const seats = Array.from({ length: passengers }, (_, i) => `${8 + (h >> 4) % 28 + Math.floor((start + i) / 6)}${'ABCDEF'[(start + i) % 6]}`);
  return { terminal: from === 'CGK' ? 'Terminal 3' : 'Terminal 1', gate: `${'ABCD'[h % 4]}${1 + (h >> 2) % 12}`, boarding: minus(departure, 45), seats };
}

export function serviceInfo(code: string, service: 'car' | 'train' | 'taxi' | 'tour' | 'guide', units: number): [string, string][] {
  const h = hash(`${code}${service}`);
  switch (service) {
    case 'car': return [['Voucher', `VC-${code}`], ['Plate', plate(h)]];
    case 'train': {
      const row = 1 + h % 18, start = h % 3;
      return [['Coach', `${1 + (h >> 3) % 8}`], ['Seats', Array.from({ length: units }, (_, i) => `${row + Math.floor((start + i) / 4)}${'ABCD'[(start + i) % 4]}`).join(', ')], ['Platform', `${1 + (h >> 5) % 6}`]];
    }
    case 'taxi': return [['Driver', NAMES[h % NAMES.length]], ['Phone', phone(h)], ['Plate', plate(h >> 2)], ['PIN', String(1000 + (h >> 4) % 9000)]];
    case 'tour': return [['Voucher', `TR-${code}`], ['Guide', NAMES[(h >> 2) % NAMES.length]], ['Phone', phone(h)]];
    case 'guide': return [['Voucher', `GD-${code}`], ['Phone', phone(h)]];
  }
}

const priced = (unitPrice: number, units: number): PriceSummary => {
  const subtotal = unitPrice * units;
  const taxes = Math.round(subtotal * 0.11 * 100) / 100;
  return { units, unitPrice, subtotal, discount: 0, taxes, total: subtotal + taxes };
};
const guest = (title: Guest['title'] = 'Mr'): Guest => ({ title, firstName: 'Demo', lastName: 'Guest', email: 'demo@example.com', phoneCode: '+62', phone: '81100000000', requests: [] });
const L = (en: string, ar: string, id?: string): Localized => ({ en, ar, ...(id && { id }) });
const GARUDA = { code: 'GA', name: L('Garuda Indonesia', 'غارودا إندونيسيا'), color: '#0a5aa8' };

export function sampleBookings(iso: (offsetDays: number) => string): Booking[] {
  const now = new Date().toISOString();
  const svc = (code: string, kind: 'car' | 'train' | 'taxi' | 'tour' | 'guide', title: Localized, date: number, units: number, unit: number, detail: Localized, method: Booking['method']): Booking => {
    const price = priced(unit, units);
    return { code, kind, createdAt: now, title, date: iso(date), guest: guest(), method, total: price.total, detail: { price, promo: '', service: { detail, units, info: serviceInfo(code, kind, units) } } };
  };
  const hotelPrice = priced(1119, 2);
  const flightPrice = priced(1200, 2);
  const pastPrice = priced(420, 3);
  const hotel: Booking = {
    code: 'SGDEMO01', kind: 'hotel', createdAt: now, title: L('Seminyak Sunset Villas', 'فيلات غروب سمينياك'), date: iso(14), guest: guest(), method: 'card', total: hotelPrice.total,
    detail: {
      price: hotelPrice, promo: '',
      stay: { roomNos: roomNosFor('SGDEMO01', 1), checkIn: iso(14), checkOut: iso(16), nights: 2, rooms: [{ adults: 2, childAges: [] }], room: L('Deluxe Pool Villa', 'فيلا ديلوكس مع مسبح'), bed: L('1 king bed', 'سرير كينغ'), meal: 'breakfast', freeCancellation: true, address: L('Seminyak city district', 'حي في بالي'), stars: 5, slug: 'seminyak-sunset-villas', location: { lat: -8.6913, lng: 115.1683 } },
    },
  };
  const flight: Booking = {
    code: 'SGDEMO02', kind: 'flight', createdAt: now, title: L('CGK → DPS, DPS → CGK', 'CGK → DPS, DPS → CGK'), date: iso(30), guest: guest('Ms'), method: 'qris', total: flightPrice.total,
    detail: {
      price: flightPrice, promo: '', passengers: 2,
      flights: [
        { airline: GARUDA, durationMin: 115, ...legExtras('SGDEMO02', 0, 'CGK', '07:15', 2), number: 'GA412', from: 'CGK', to: 'DPS', date: iso(30), departure: '07:15', arrival: '10:10', cabin: 'economy', baggageKg: 20, stops: 0, refundable: true },
        { airline: GARUDA, durationMin: 115, ...legExtras('SGDEMO02', 1, 'DPS', '18:30', 2), number: 'GA417', from: 'DPS', to: 'CGK', date: iso(33), departure: '18:30', arrival: '19:25', cabin: 'economy', baggageKg: 20, stops: 0, refundable: true },
      ],
    },
  };
  const guide = svc('SGDEMO07', 'guide', L('Tour guide I Made Arta', 'المرشد I Made Arta', 'Pemandu wisata I Made Arta'), 20, 2, 95, L('Bali · Bahasa Indonesia, English, 日本語', 'بالي · Bahasa Indonesia, English, 日本語', 'Bali · Bahasa Indonesia, English, 日本語'), 'ewallet');
  guide.cancelledAt = now;
  guide.refund = guide.total;
  guide.cancelReason = { code: 'plans' };
  const past: Booking = {
    code: 'SGDEMO08', kind: 'hotel', createdAt: now, title: L('Ubud Rice Terrace Retreat', 'ملاذ مدرجات الأرز في أوبود'), date: iso(-20), guest: guest(), method: 'ewallet', total: pastPrice.total,
    detail: {
      price: pastPrice, promo: '',
      stay: { roomNos: roomNosFor('SGDEMO08', 1), checkIn: iso(-20), checkOut: iso(-17), nights: 3, rooms: [{ adults: 2, childAges: [] }], room: L('Superior Garden Room', 'غرفة حديقة سوبيريور', 'Kamar Taman Superior'), bed: L('2 single beds', 'سريران فرديان'), meal: 'breakfast', freeCancellation: true, address: L('Ubud, Bali', 'أوبود، بالي', 'Ubud, Bali'), stars: 4, slug: 'ubud-rice-terrace-retreat', location: { lat: -8.5069, lng: 115.2625 } },
    },
  };
  return [
    hotel,
    flight,
    svc('SGDEMO03', 'car', L('Toyota Avanza or similar', 'تويوتا أفانزا أو مشابه'), 7, 3, 180, L(`Bali – Ngurah Rai Airport · ${iso(7)} → ${iso(10)} (10:00)`, `بالي – مطار نغوراه راي · ${iso(7)} ← ${iso(10)} (10:00)`, `Bali – Bandara Ngurah Rai · ${iso(7)} → ${iso(10)} (10:00)`), 'card'),
    svc('SGDEMO04', 'train', L('Jakarta → Bandung', 'جاكرتا ← باندونغ'), -10, 2, 150, L('Whoosh G1234 · 08:00 – 08:46 · Economy', 'Whoosh G1234 · 08:00 – 08:46 · السياحية', 'Whoosh G1234 · 08:00 – 08:46 · Ekonomi'), 'va'),
    svc('SGDEMO05', 'taxi', L('Airport DPS → hotel', 'المطار DPS ← الفندق', 'Bandara DPS → hotel'), 14, 1, 210, L('Seminyak Sunset Villas · MPV (Toyota Innova or similar) · 10:10 · child seat', 'Seminyak Sunset Villas · ميني فان (تويوتا إينوفا أو مشابه) · 10:10 · مقعد أطفال', 'Seminyak Sunset Villas · MPV (Toyota Innova atau setara) · 10:10 · kursi anak'), 'qris'),
    svc('SGDEMO06', 'tour', L('Komodo Sailing Trip', 'رحلة إبحار كومودو', 'Pelayaran Komodo'), 45, 3, 560, L('3D2N · Boat, Meals, Guide, Tickets', '3 أيام · قارب، وجبات، مرشد، تذاكر', '3H2M · Kapal, Makan, Pemandu, Tiket'), 'installment'),
    guide,
    past,
  ];
}
