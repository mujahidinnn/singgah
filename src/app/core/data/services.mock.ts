import { CityId, Localized } from '../models/hotel.model';
import { photo } from './destinations.mock';

const hash = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const L = (en: string, ar: string, id: string): Localized => ({ en, ar, id });

export const TAXI_AIRPORTS: { code: string; city: CityId; name: Localized }[] = [
  { code: 'CGK', city: 'jakarta', name: L('Jakarta – Soekarno-Hatta (CGK)', 'جاكرتا – سوكارنو-هاتا', 'Jakarta – Soekarno-Hatta (CGK)') },
  { code: 'DPS', city: 'bali', name: L('Bali – Ngurah Rai (DPS)', 'بالي – نغوراه راي', 'Bali – Ngurah Rai (DPS)') },
  { code: 'YIA', city: 'yogyakarta', name: L('Yogyakarta – YIA', 'يوغياكارتا – YIA', 'Yogyakarta – YIA') },
  { code: 'BDO', city: 'bandung', name: L('Bandung – Husein Sastranegara (BDO)', 'باندونغ – حسين ساستراندغارا', 'Bandung – Husein Sastranegara (BDO)') },
  { code: 'LOP', city: 'lombok', name: L('Lombok – International (LOP)', 'لومبوك – الدولي', 'Lombok – Internasional (LOP)') },
  { code: 'LBJ', city: 'labuan-bajo', name: L('Labuan Bajo – Komodo (LBJ)', 'لابوان باجو – كومودو', 'Labuan Bajo – Komodo (LBJ)') },
];

export type VehicleId = 'sedan' | 'mpv' | 'van' | 'luxury';
export interface Vehicle { id: VehicleId; name: Localized; seats: number; bags: number; factor: number }
export const VEHICLES: Vehicle[] = [
  { id: 'sedan', name: L('Sedan (Toyota Vios or similar)', 'سيدان (تويوتا فيوس أو مشابه)', 'Sedan (Toyota Vios atau setara)'), seats: 3, bags: 2, factor: 1 },
  { id: 'mpv', name: L('MPV (Toyota Innova or similar)', 'ميني فان (تويوتا إينوفا أو مشابه)', 'MPV (Toyota Innova atau setara)'), seats: 6, bags: 4, factor: 1.35 },
  { id: 'van', name: L('Van (Toyota Hiace or similar)', 'فان (تويوتا هايس أو مشابه)', 'Van (Toyota Hiace atau setara)'), seats: 10, bags: 8, factor: 1.9 },
  { id: 'luxury', name: L('Luxury (Alphard or similar)', 'فاخرة (ألفارد أو مشابه)', 'Mewah (Alphard atau setara)'), seats: 6, bags: 4, factor: 2.6 },
];

export const transferKm = (airport: string, hotelSlug: string) => 4 + (hash(airport + hotelSlug) % 36);
export const transferPrice = (km: number, v: Vehicle) => Math.round(((25 + 2.2 * km) * v.factor) / 5) * 5;
export const CHARTER_HOURS = [4, 8, 12] as const;
export const charterRate = (hours: number, v: Vehicle) => Math.round(22 * v.factor * (hours >= 8 ? 0.85 : 1));

export type Include = 'hotel' | 'transfer' | 'guide' | 'meals' | 'boat' | 'tickets';
export const INCLUDES: Record<Include, Localized> = {
  hotel: L('Hotel', 'فندق', 'Hotel'), transfer: L('Airport transfer', 'نقل من المطار', 'Antar-jemput bandara'), guide: L('Local guide', 'مرشد محلي', 'Pemandu lokal'),
  meals: L('Meals', 'وجبات', 'Makan'), boat: L('Boat', 'قارب', 'Kapal'), tickets: L('Entrance tickets', 'تذاكر الدخول', 'Tiket masuk'),
};
export interface Tour {
  id: string; city: CityId; title: Localized; days: number; nights: number; price: number;
  image: string; highlights: Localized[]; includes: Include[]; rating: number;
}
export const TOURS: Tour[] = [
  { id: 'bali-classic', city: 'bali', title: L('Bali Classic', 'بالي الكلاسيكية', 'Bali Klasik'), days: 4, nights: 3, price: 310, image: photo('1537996194471-e657df975ab4'), rating: 9.1,
    highlights: [L('Ubud rice terraces', 'مدرجات الأرز في أوبود', 'Sawah terasering Ubud'), L('Uluwatu sunset', 'غروب أولوواتو', 'Sunset Uluwatu'), L('Tanah Lot temple', 'معبد تاناه لوت', 'Pura Tanah Lot')], includes: ['hotel', 'transfer', 'guide', 'tickets'] },
  { id: 'yogya-heritage', city: 'yogyakarta', title: L('Yogyakarta Heritage', 'تراث يوغياكارتا', 'Warisan Yogyakarta'), days: 3, nights: 2, price: 230, image: photo('1596402184320-417e7178b2cd'), rating: 8.9,
    highlights: [L('Borobudur at sunrise', 'بوروبودور عند الشروق', 'Borobudur saat matahari terbit'), L('Prambanan temple', 'معبد برامبانان', 'Candi Prambanan'), L('Malioboro street food', 'مأكولات شارع مالیوبورو', 'Kuliner Malioboro')], includes: ['hotel', 'transfer', 'guide', 'tickets', 'meals'] },
  { id: 'komodo-sailing', city: 'labuan-bajo', title: L('Komodo Sailing Trip', 'رحلة إبحار كومودو', 'Pelayaran Komodo'), days: 3, nights: 2, price: 560, image: photo('1570789210967-2cac24afeb00'), rating: 9.4,
    highlights: [L('Padar Island viewpoint', 'إطلالة جزيرة بادار', 'Puncak Pulau Padar'), L('Komodo dragons', 'تنانين كومودو', 'Komodo di habitatnya'), L('Pink Beach snorkeling', 'الغوص في الشاطئ الوردي', 'Snorkeling Pantai Pink')], includes: ['boat', 'meals', 'guide', 'tickets'] },
  { id: 'lombok-gili', city: 'lombok', title: L('Lombok & Gili Escape', 'لومبوك وجزر جيلي', 'Lombok & Gili'), days: 4, nights: 3, price: 420, image: photo('1590523278191-995cbcda646b'), rating: 8.8,
    highlights: [L('Gili Trawangan island hop', 'التنقل بين جزر جيلي', 'Island hopping Gili'), L('Senggigi sunset', 'غروب سنغيغي', 'Sunset Senggigi'), L('Sasak village visit', 'زيارة قرية ساساك', 'Desa adat Sasak')], includes: ['hotel', 'transfer', 'boat', 'guide'] },
  { id: 'bandung-highland', city: 'bandung', title: L('Bandung Highland Weekend', 'عطلة مرتفعات باندونغ', 'Akhir Pekan Dataran Tinggi Bandung'), days: 2, nights: 1, price: 150, image: photo('1559628233-100c798642d4'), rating: 8.6,
    highlights: [L('Tea plantation walk', 'جولة في مزارع الشاي', 'Jalan santai kebun teh'), L('Lembang floating market', 'سوق لمبانغ العائم', 'Floating Market Lembang'), L('Tangkuban Perahu crater', 'فوهة تانغكوبان بيراهو', 'Kawah Tangkuban Perahu')], includes: ['hotel', 'transfer', 'tickets'] },
  { id: 'jakarta-city', city: 'jakarta', title: L('Jakarta City Highlights', 'أبرز معالم جاكرتا', 'Jakarta Sehari Penuh'), days: 1, nights: 0, price: 65, image: photo('1555899434-94d1368aa7af'), rating: 8.4,
    highlights: [L('Monas & National Museum', 'موناس والمتحف الوطني', 'Monas & Museum Nasional'), L('Kota Tua old town', 'المدينة القديمة كوتا تو', 'Kota Tua'), L('Local lunch', 'غداء محلي', 'Makan siang khas Betawi')], includes: ['transfer', 'guide', 'meals'] },
];

export type Lang = 'id' | 'en' | 'ar' | 'zh' | 'ja';
export type Specialty = 'culture' | 'nature' | 'food' | 'diving' | 'photo' | 'family';
export const SPECIALTIES: Record<Specialty, Localized> = {
  culture: L('History & culture', 'التاريخ والثقافة', 'Sejarah & budaya'), nature: L('Nature & hiking', 'الطبيعة والمشي', 'Alam & trekking'),
  food: L('Food tours', 'جولات الطعام', 'Wisata kuliner'), diving: L('Diving & snorkeling', 'الغوص', 'Diving & snorkeling'),
  photo: L('Photography', 'التصوير', 'Fotografi'), family: L('Family trips', 'رحلات عائلية', 'Wisata keluarga'),
};
export const GUIDE_LANGS: Record<Lang, string> = { id: 'Bahasa Indonesia', en: 'English', ar: 'العربية', zh: '中文', ja: '日本語' };
export interface Guide {
  id: string; name: string; city: CityId; languages: Lang[]; specialties: Specialty[]; years: number; trips: number;
  rating: number; price: number; bio: Localized; hue: number;
}
export const GUIDES: Guide[] = [
  { id: 'made', name: 'I Made Arta', city: 'bali', languages: ['id', 'en', 'ja'], specialties: ['culture', 'photo'], years: 9, trips: 860, rating: 9.6, price: 95, hue: 178, bio: L('Born in Ubud, loves temple ceremonies and sunrise spots away from the crowds.', 'وُلد في أوبود، يحب احتفالات المعابد وأماكن الشروق بعيداً عن الزحام.', 'Asli Ubud, ahli upacara pura dan titik sunrise yang jauh dari keramaian.') },
  { id: 'ayu', name: 'Ni Luh Ayu', city: 'bali', languages: ['id', 'en'], specialties: ['food', 'family'], years: 6, trips: 540, rating: 9.3, price: 80, hue: 160, bio: L('Market-to-table food tours and relaxed itineraries for families with kids.', 'جولات طعام من السوق إلى المائدة وبرامج مريحة للعائلات.', 'Tur kuliner dari pasar ke meja makan dan itinerary santai untuk keluarga.') },
  { id: 'rizky', name: 'Rizky Pratama', city: 'yogyakarta', languages: ['id', 'en', 'ar'], specialties: ['culture', 'food'], years: 8, trips: 720, rating: 9.4, price: 70, hue: 290, bio: L('Explains Borobudur and Prambanan stories, then takes you to the best gudeg in town.', 'يشرح حكايات بوروبودور وبرامبانان ثم يأخذك لأفضل جوديغ.', 'Menceritakan kisah Borobudur dan Prambanan, lalu mengajak mencicip gudeg terbaik.') },
  { id: 'sekar', name: 'Sekar Wulandari', city: 'yogyakarta', languages: ['id', 'en', 'zh'], specialties: ['photo', 'nature'], years: 5, trips: 380, rating: 9.1, price: 65, hue: 330, bio: L('Merapi sunrise jeep tours and photo spots around the old city.', 'جولات جيب عند شروق ميرابي ومواقع تصوير.', 'Tur jeep Merapi dan spot foto di sekitar kota lama.') },
  { id: 'dimas', name: 'Dimas Saputra', city: 'jakarta', languages: ['id', 'en'], specialties: ['culture', 'food'], years: 7, trips: 610, rating: 9.0, price: 75, hue: 215, bio: L('Kota Tua, museums and street food from Menteng to Glodok.', 'كوتا تو والمتاحف وطعام الشارع.', 'Kota Tua, museum, dan jajanan kaki lima dari Menteng sampai Glodok.') },
  { id: 'nanda', name: 'Nanda Kusuma', city: 'bandung', languages: ['id', 'en'], specialties: ['nature', 'family'], years: 4, trips: 290, rating: 8.9, price: 60, hue: 100, bio: L('Tea plantations, crater walks and kid-friendly stops around Lembang.', 'مزارع الشاي والفوهات ومحطات مناسبة للأطفال.', 'Kebun teh, jalan kawah, dan tempat ramah anak di sekitar Lembang.') },
  { id: 'lalu', name: 'Lalu Hamdan', city: 'lombok', languages: ['id', 'en', 'ar'], specialties: ['diving', 'nature'], years: 10, trips: 940, rating: 9.5, price: 90, hue: 25, bio: L('Certified dive guide for the Gilis and southern beaches; halal food spots everywhere.', 'مرشد غوص معتمد لجزر جيلي والشواطئ الجنوبية.', 'Pemandu selam bersertifikat untuk Gili dan pantai selatan; tahu banyak tempat makan halal.') },
  { id: 'yosef', name: 'Yosef Ndaru', city: 'labuan-bajo', languages: ['id', 'en', 'ja'], specialties: ['diving', 'nature', 'photo'], years: 8, trips: 700, rating: 9.7, price: 110, hue: 260, bio: L('Komodo National Park ranger-trained; Padar sunrise and manta point snorkeling.', 'مدرّب مع حراس حديقة كومودو الوطنية.', 'Dilatih bersama ranger Taman Nasional Komodo; ahli sunrise Padar dan snorkeling manta.') },
];
