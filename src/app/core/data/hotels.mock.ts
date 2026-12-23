import { Amenity, CityId, Hotel, PropertyType, Room } from '../models/hotel.model';
import { photo } from './destinations.mock';
import { ID_TEXT } from '../services/id';

const idt = (s: string) => ID_TEXT[s] ?? s;

const POOLS = ['1566073771259-6a8506099945', '1582719508461-905c673771fd', '1551882547-ff40c63fe5fa', '1520250497591-112f2f40a3f4',
  '1542314831-068cd1dbfeeb', '1564501049412-61c2a3083791', '1571896349842-33c89424de2d', '1445019980597-93fa8acb246c'];
const ROOMS = ['1611892440504-42a792e24d32', '1590490360182-c33d57733427', '1631049307264-da0ec9d70304', '1578683010236-d716f9a3f461'];

const rooms = (slug: string, base: number, i: number): Room[] =>
  ([
    ['std', { en: 'Superior Twin Room', ar: 'غرفة سوبيريور بسريرين' }, { en: '2 single beds', ar: 'سريران مفردان' }, 28, 2, 1],
    ['dlx', { en: 'Deluxe King Room with City View', ar: 'غرفة ديلوكس كينج مطلة على المدينة' }, { en: '1 king bed', ar: 'سرير كينج' }, 36, 3, 1.25],
    ['fam', { en: 'Family Suite', ar: 'جناح عائلي' }, { en: '1 king + 2 single beds', ar: 'سرير كينج وسريران مفردان' }, 58, 5, 1.8],
  ] as const).map(([key, name, bed, sizeSqm, maxGuests, factor], r) => {
    const price = Math.round(base * factor);
    return {
      id: `${slug}-${key}`, name, bed, sizeSqm, maxGuests,
      image: photo(ROOMS[(i + r) % ROOMS.length], 500),
      roomsLeft: 2 + ((i + r * 3) % 6),
      rates: [
        { id: `${slug}-${key}-ro-nr`, meal: 'room-only', freeCancellation: false, price },
        { id: `${slug}-${key}-ro-fc`, meal: 'room-only', freeCancellation: i % 4 !== 3, price: Math.round(price * 1.1) },
        { id: `${slug}-${key}-bb-fc`, meal: 'breakfast', freeCancellation: i % 4 !== 3, price: Math.round(price * 1.22) },
        ...(i % 3 === 0 ? [{ id: `${slug}-${key}-hb-fc`, meal: 'half-board' as const, freeCancellation: true, price: Math.round(price * 1.4) }] : []),
      ],
    };
  });

type Row = [slug: string, city: CityId, en: string, ar: string, stars: 3 | 4 | 5, type: PropertyType, price: number, rating: number,
  reviews: number, km: number, center: number, lat: number, lng: number];

const LANDMARK: Record<CityId, [string, string]> = {
  makkah: ['Al Haram', 'الحرم'], dubai: ['Burj Khalifa', 'برج خليفة'], riyadh: ['Kingdom Centre', 'برج المملكة'],
  jeddah: ['the Corniche', 'الكورنيش'], istanbul: ['Sultanahmet', 'السلطان أحمد'], cairo: ['the Pyramids', 'الأهرامات'],
  bali: ['Seminyak Beach', 'شاطئ سمينياك'], jakarta: ['Monas', 'موناس'], yogyakarta: ['Malioboro Street', 'شارع مالیوبورو'],
  bandung: ['Alun-Alun Bandung', 'ساحة باندونغ'], lombok: ['Senggigi Beach', 'شاطئ سنغيغي'], 'labuan-bajo': ['Labuan Bajo Harbour', 'ميناء لابوان باجو'],
};
const CITY: Record<CityId, [string, string]> = {
  makkah: ['Makkah', 'مكة المكرمة'], dubai: ['Dubai', 'دبي'], riyadh: ['Riyadh', 'الرياض'],
  jeddah: ['Jeddah', 'جدة'], istanbul: ['Istanbul', 'إسطنبول'], cairo: ['Cairo', 'القاهرة'],
  bali: ['Bali', 'بالي'], jakarta: ['Jakarta', 'جاكرتا'], yogyakarta: ['Yogyakarta', 'يوغياكارتا'],
  bandung: ['Bandung', 'باندونغ'], lombok: ['Lombok', 'لومبوك'], 'labuan-bajo': ['Labuan Bajo', 'لابوان باجو'],
};

const ROWS: Row[] = [
  ['seminyak-sunset-villas', 'bali', 'Seminyak Sunset Villas', 'فيلات غروب سمينياك', 5, 'resort', 650, 9.2, 1860, 0.4, 9, -8.6913, 115.1683],
  ['ubud-rice-terrace-retreat', 'bali', 'Ubud Rice Terrace Retreat', 'ملاذ مدرجات الأرز في أوبود', 4, 'resort', 380, 9.0, 1240, 28, 1.2, -8.5069, 115.2625],
  ['kuta-beach-inn', 'bali', 'Kuta Beach Inn', 'نزل شاطئ كوتا', 3, 'hotel', 160, 7.9, 2310, 0.2, 10, -8.7184, 115.1686],
  ['menteng-grand-hotel', 'jakarta', 'Menteng Grand Hotel', 'فندق منتنج الكبير', 5, 'hotel', 520, 8.8, 1420, 1.8, 2, -6.1950, 106.8300],
  ['sudirman-business-suites', 'jakarta', 'Sudirman Business Suites', 'أجنحة سوديرمان للأعمال', 4, 'apartment', 290, 8.3, 960, 4.5, 5, -6.2088, 106.8185],
  ['malioboro-heritage-hotel', 'yogyakarta', 'Malioboro Heritage Hotel', 'فندق مالیوبورو التراثي', 4, 'hotel', 210, 8.6, 1530, 0.3, 0.6, -7.7926, 110.3659],
  ['prambanan-view-guesthouse', 'yogyakarta', 'Prambanan View Guesthouse', 'بيت ضيافة إطلالة برامبانان', 3, 'hotel', 125, 8.1, 540, 1.2, 15, -7.7520, 110.4912],
  ['lembang-pine-resort', 'bandung', 'Lembang Pine Resort', 'منتجع صنوبر ليمبانج', 4, 'resort', 260, 8.7, 870, 14, 16, -6.8120, 107.6180],
  ['dago-hills-hotel', 'bandung', 'Dago Hills Hotel', 'فندق تلال داغو', 3, 'hotel', 150, 8.0, 720, 3.5, 4, -6.8850, 107.6130],
  ['senggigi-bay-resort', 'lombok', 'Senggigi Bay Resort', 'منتجع خليج سنغيغي', 5, 'resort', 470, 8.9, 690, 0.3, 12, -8.4930, 116.0430],
  ['gili-coral-bungalows', 'lombok', 'Gili Coral Bungalows', 'بنغالو جيلي المرجاني', 3, 'resort', 190, 8.4, 410, 35, 38, -8.3510, 116.0380],
  ['komodo-harbour-hotel', 'labuan-bajo', 'Komodo Harbour Hotel', 'فندق ميناء كومودو', 4, 'hotel', 300, 8.5, 520, 0.2, 0.5, -8.4967, 119.8877],
  ['ajyad-crown-towers', 'makkah', 'Ajyad Crown Towers', 'أبراج أجياد كراون', 5, 'hotel', 720, 9.1, 3420, 0.2, 0.3, 21.4189, 39.8262],
  ['misfalah-pilgrim-inn', 'makkah', 'Misfalah Pilgrim Inn', 'نزل المسفلة للمعتمرين', 3, 'hotel', 189, 7.8, 1185, 0.9, 1.1, 21.4141, 39.8231],
  ['marina-pearl-resort', 'dubai', 'Marina Pearl Resort', 'منتجع لؤلؤة المارينا', 5, 'resort', 890, 8.8, 1240, 22, 24, 25.0805, 55.1403],
  ['deira-creek-suites', 'dubai', 'Deira Creek Suites', 'أجنحة خور ديرة', 4, 'apartment', 320, 8.2, 2030, 12, 6, 25.2697, 55.3095],
  ['olaya-grand-hotel', 'riyadh', 'Olaya Grand Hotel', 'فندق العليا الكبير', 5, 'hotel', 610, 8.9, 874, 0.8, 9, 24.7114, 46.6744],
  ['diriyah-garden-apartments', 'riyadh', 'Diriyah Garden Apartments', 'شقق حدائق الدرعية', 3, 'apartment', 230, 8.0, 512, 14, 11, 24.7337, 46.5750],
  ['corniche-blue-hotel', 'jeddah', 'Corniche Blue Hotel', 'فندق الكورنيش الأزرق', 4, 'hotel', 380, 8.5, 1602, 0.3, 7, 21.5810, 39.1090],
  ['albalad-heritage-house', 'jeddah', 'Al Balad Heritage House', 'بيت البلد التراثي', 3, 'hotel', 175, 8.6, 433, 6, 0.4, 21.4858, 39.1925],
  ['bosphorus-view-palace', 'istanbul', 'Bosphorus View Palace', 'قصر إطلالة البوسفور', 5, 'hotel', 640, 9.3, 2760, 4, 3, 41.0390, 28.9940],
  ['galata-loft-residence', 'istanbul', 'Galata Loft Residence', 'إقامة لوفت غلطة', 4, 'apartment', 290, 8.4, 978, 2.5, 1.5, 41.0256, 28.9742],
  ['nile-horizon-hotel', 'cairo', 'Nile Horizon Hotel', 'فندق أفق النيل', 4, 'hotel', 260, 8.3, 1911, 15, 1, 30.0459, 31.2243],
  ['giza-oasis-resort', 'cairo', 'Giza Oasis Resort', 'منتجع واحة الجيزة', 5, 'resort', 450, 8.7, 1320, 1.2, 18, 29.9870, 31.1420],
  ['jabal-omar-residence', 'makkah', 'Jabal Omar Residence', 'إقامة جبل عمر', 4, 'apartment', 430, 8.4, 1530, 0.5, 0.6, 21.4207, 39.8205],
  ['aziziah-comfort-hotel', 'makkah', 'Aziziah Comfort Hotel', 'فندق راحة العزيزية', 4, 'hotel', 280, 8.1, 640, 4.2, 4.5, 21.4040, 39.8660],
  ['palm-dunes-resort', 'dubai', 'Palm Dunes Resort', 'منتجع كثبان النخلة', 4, 'resort', 540, 8.5, 1765, 24, 26, 25.1124, 55.1390],
  ['downtown-nest-hotel', 'dubai', 'Downtown Nest Hotel', 'فندق عش وسط المدينة', 3, 'hotel', 245, 7.9, 980, 0.9, 1.2, 25.1920, 55.2790],
  ['malaz-budget-inn', 'riyadh', 'Malaz Budget Inn', 'نزل الملز الاقتصادي', 3, 'hotel', 210, 7.5, 389, 7, 4, 24.6640, 46.7330],
  ['tahlia-suites', 'riyadh', 'Tahlia Suites', 'أجنحة التحلية', 4, 'apartment', 395, 8.6, 702, 2.1, 7, 24.6950, 46.6830],
  ['red-sea-lagoon-resort', 'jeddah', 'Red Sea Lagoon Resort', 'منتجع بحيرة البحر الأحمر', 5, 'resort', 760, 9.0, 845, 9, 28, 21.7500, 39.1200],
  ['hamra-city-apartments', 'jeddah', 'Hamra City Apartments', 'شقق الحمراء', 4, 'apartment', 265, 8.0, 571, 1.4, 5, 21.5270, 39.1620],
  ['taksim-budget-hotel', 'istanbul', 'Taksim Budget Hotel', 'فندق تقسيم الاقتصادي', 3, 'hotel', 160, 7.6, 2210, 4.5, 2, 41.0370, 28.9850],
  ['old-city-garden-hotel', 'istanbul', 'Old City Garden Hotel', 'فندق حديقة المدينة القديمة', 4, 'hotel', 340, 8.9, 1466, 0.4, 0.8, 41.0056, 28.9769],
  ['zamalek-house', 'cairo', 'Zamalek House', 'بيت الزمالك', 3, 'apartment', 120, 8.2, 655, 17, 3, 30.0610, 31.2200],
  ['downtown-cairo-suites', 'cairo', 'Downtown Cairo Suites', 'أجنحة وسط القاهرة', 4, 'hotel', 195, 7.7, 1032, 16, 0.5, 30.0480, 31.2400],
];

const AMENITIES: Record<number, Amenity[]> = {
  5: ['wifi', 'pool', 'spa', 'gym', 'restaurant', 'parking', 'shuttle'],
  4: ['wifi', 'pool', 'gym', 'restaurant', 'parking'],
  3: ['wifi', 'restaurant', 'shuttle'],
};

export const HOTELS: Hotel[] = ROWS.map(([slug, city, en, ar, stars, type, price, rating, reviews, km, center, lat, lng], i) => {
  const score = (delta: number) => Math.min(10, Math.round((rating + delta) * 10) / 10);
  return {
    id: slug, slug, city, stars, type, rating, reviewCount: reviews,
    name: { en, ar },
    address: { en: `${CITY[city][0]} city district`, ar: `حي في ${CITY[city][1]}`, id: `Kawasan ${idt(CITY[city][0])}` },
    landmark: { en: LANDMARK[city][0], ar: LANDMARK[city][1], id: idt(LANDMARK[city][0]) },
    distanceKm: km, distanceFromCenterKm: center, location: { lat, lng },
    amenities: AMENITIES[stars],
    images: [...POOLS.map((_, n) => POOLS[(i + n) % POOLS.length]), ...ROOMS].map((id) => photo(id, 960)),
    breakdown: { cleanliness: score(0.2), location: score(0.4), staff: score(-0.1), value: score(-0.4) },
    originalPrice: Math.round(price * (i % 2 ? 1.18 : 1.32)),
    topPick: rating >= 8.8,
    rooms: rooms(slug, price, i),
  };
});
