import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Booking, PaymentMethod, REASONS } from '../../core/models/booking.model';
import { KINDS, kindOf } from './kinds';
import { qrPath } from '../../shared/qr';
import { FlightCheckin } from './flight-checkin';
import { BookingReview } from './booking-review';
import { HotelMap } from '../../shared/components/hotel-map';
import { MockDataService } from '../../core/services/mock-data.service';
import { bookingIcs } from '../../core/services/booking-ics';
import { AirlineLogo } from '../../shared/components/airline-logo';
import { Logo } from '../../shared/components/logo';
import { Icon } from '../../shared/components/icon';
import { TranslationKey } from '../../core/services/translations';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { BookingStore, isoDate, refundFor } from '../../core/services/booking-store.service';
import { I18nService } from '../../core/services/i18n.service';
import { CurrencyConvertPipe } from '../../shared/pipes/currency-convert.pipe';

const SERVICE_LABELS: Record<string, string[]> = {
  car: ['Location', 'Period'], train: ['Train', 'Schedule', 'Class'], taxi: ['Hotel', 'Vehicle', 'Pickup', 'Extras'], tour: ['Duration', 'Includes'], guide: ['City', 'Languages'],
};

type Rule = [en: string, ar: string, id: string];
const COMMON: Rule[] = [
  ['Keep your booking code: you need it at check-in and when contacting support.', 'احتفظ برقم الحجز: ستحتاجه عند الوصول أو عند التواصل مع الدعم.', 'Simpan kode booking: dibutuhkan saat check-in dan saat menghubungi bantuan.'],
  ['Name on the booking must match your ID or passport.', 'يجب أن يطابق الاسم في الحجز هويتك أو جواز سفرك.', 'Nama pada booking harus sama dengan KTP atau paspor.'],
];
const RULES: Record<NonNullable<Booking['kind']>, Rule[]> = {
  hotel: [
    ['Check-in from 14:00, check-out until 12:00. Early check-in or late check-out depends on availability.', 'تسجيل الدخول من 14:00 والمغادرة حتى 12:00، والتبكير أو التأخير حسب التوفر.', 'Check-in mulai 14.00, check-out maksimal 12.00. Check-in awal atau check-out terlambat tergantung ketersediaan.'],
    ['Free cancellation applies only to rates marked "Free cancellation"; otherwise the booking is non-refundable.', 'الإلغاء المجاني ينطبق فقط على الأسعار المعلّمة بذلك، وإلا فالحجز غير قابل للاسترداد.', 'Pembatalan gratis hanya untuk tarif bertanda "Gratis pembatalan"; selain itu tidak dapat dikembalikan.'],
    ['No-show or cancellation after the deadline is charged the first night.', 'عدم الحضور أو الإلغاء بعد الموعد يُحاسب عليه ليلة أولى.', 'Tidak datang atau membatalkan lewat batas waktu dikenakan biaya malam pertama.'],
    ['Extra guests or beds must be approved by the hotel and may incur a fee.', 'الضيوف أو الأسرّة الإضافية تتطلب موافقة الفندق وقد تترتب عليها رسوم.', 'Tamu atau tempat tidur tambahan harus disetujui hotel dan dapat dikenai biaya.'],
    ['The hotel may ask for a refundable deposit on arrival.', 'قد يطلب الفندق وديعة قابلة للاسترداد عند الوصول.', 'Hotel dapat meminta deposit yang dikembalikan saat kedatangan.'],
  ],
  flight: [
    ['Arrive at the airport at least 2 hours before departure; check-in closes 45 minutes before.', 'احضر إلى المطار قبل ساعتين على الأقل؛ يُغلق التسجيل قبل 45 دقيقة.', 'Tiba di bandara minimal 2 jam sebelum berangkat; check-in ditutup 45 menit sebelumnya.'],
    ['Changes and refunds follow the airline fare rules.', 'التغيير والاسترداد وفق شروط شركة الطيران.', 'Perubahan dan refund mengikuti aturan tarif maskapai.'],
    ['Baggage allowance depends on the fare; extra baggage is paid at the airport.', 'الأمتعة المسموحة حسب الفئة، والإضافية تُدفع في المطار.', 'Jatah bagasi tergantung tarif; bagasi tambahan dibayar di bandara.'],
  ],
  train: [
    ['Arrive at the station 30 minutes before departure and show your e-ticket with ID.', 'احضر إلى المحطة قبل 30 دقيقة وأبرز التذكرة الإلكترونية مع الهوية.', 'Tiba di stasiun 30 menit sebelum berangkat dan tunjukkan e-tiket beserta identitas.'],
    ['The ticket is valid only for the booked train and date.', 'التذكرة صالحة فقط للقطار والتاريخ المحجوزين.', 'Tiket hanya berlaku untuk kereta dan tanggal yang dipesan.'],
    ['Cancellation and rescheduling must be made before departure, subject to a fee.', 'الإلغاء وتغيير الموعد قبل المغادرة مع رسوم.', 'Pembatalan dan perubahan jadwal sebelum keberangkatan, dikenai biaya.'],
  ],
  car: [
    ['Driver must be at least 21 and show a valid driving licence and ID.', 'يجب أن يكون السائق 21 عاماً على الأقل ومعه رخصة قيادة وهوية سارية.', 'Pengemudi minimal 21 tahun dan membawa SIM serta identitas yang berlaku.'],
    ['Fuel policy: return the car with the same fuel level.', 'سياسة الوقود: أعد السيارة بنفس مستوى الوقود.', 'Kebijakan BBM: kembalikan mobil dengan level BBM yang sama.'],
    ['A security deposit may be held; fines and damage are the renter’s responsibility.', 'قد تُحجز وديعة تأمين؛ المخالفات والأضرار على المستأجر.', 'Deposit dapat ditahan; denda dan kerusakan menjadi tanggung jawab penyewa.'],
  ],
  taxi: [
    ['The driver waits up to 60 minutes after landing at airports, 15 minutes elsewhere.', 'ينتظر السائق حتى 60 دقيقة بعد الهبوط في المطار و15 دقيقة في غيره.', 'Pengemudi menunggu hingga 60 menit setelah mendarat di bandara, 15 menit di lokasi lain.'],
    ['Price is fixed; tolls and parking are included unless stated otherwise.', 'السعر ثابت وتشمل الرسوم ومواقف السيارات ما لم يُذكر خلاف ذلك.', 'Harga tetap; tol dan parkir sudah termasuk kecuali disebutkan lain.'],
    ['Free cancellation up to 24 hours before pickup.', 'إلغاء مجاني حتى 24 ساعة قبل الاستلام.', 'Gratis pembatalan hingga 24 jam sebelum penjemputan.'],
  ],
  tour: [
    ['The meeting point and time are confirmed by the operator before the trip.', 'يؤكد المنظّم نقطة اللقاء والوقت قبل الرحلة.', 'Titik kumpul dan waktu dikonfirmasi operator sebelum perjalanan.'],
    ['Free cancellation up to 24 hours before the trip; after that no refund.', 'إلغاء مجاني حتى 24 ساعة قبل الرحلة، وبعدها لا استرداد.', 'Gratis pembatalan hingga 24 jam sebelum trip; setelahnya tidak ada refund.'],
    ['The itinerary may change because of weather or safety; an equal alternative will be offered.', 'قد يتغير البرنامج بسبب الطقس أو السلامة مع عرض بديل مماثل.', 'Itinerary dapat berubah karena cuaca atau keselamatan; akan ditawarkan alternatif setara.'],
  ],
  guide: [
    ['The guide contacts you before the date to confirm the meeting point.', 'يتواصل معك المرشد قبل الموعد لتأكيد نقطة اللقاء.', 'Pemandu menghubungi sebelum tanggal untuk konfirmasi titik temu.'],
    ['Price covers the guide’s service for one day; tickets, meals and transport are separate.', 'السعر يشمل خدمة المرشد ليوم واحد؛ التذاكر والوجبات والمواصلات منفصلة.', 'Harga mencakup jasa pemandu satu hari; tiket masuk, makan, dan transport terpisah.'],
    ['Free cancellation up to 24 hours before the date.', 'إلغاء مجاني حتى 24 ساعة قبل الموعد.', 'Gratis pembatalan hingga 24 jam sebelum tanggal.'],
  ],
};

@Component({
  selector: 'app-booking-detail',
  imports: [RouterLink, FlightCheckin, BookingReview, HotelMap, AirlineLogo, Icon, Logo, CurrencyConvertPipe, TranslatePipe],
  template: `
    <section class="bg-gradient-to-b from-white/0 to-black/25 pb-16 pt-8 text-white print:hidden" [class]="heroBg()">
      <div class="mx-auto max-w-4xl px-4 sm:px-6">
        <a routerLink="/bookings" class="inline-flex items-center gap-1 text-sm font-semibold text-white/80 hover:text-white"><app-icon name="chevron" class="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />{{ 'nav.bookings' | t }}</a>
        @if (b(); as b) {
          <div class="mt-3 flex flex-wrap items-center gap-3">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 backdrop-blur"><app-icon [name]="icon()" class="h-6 w-6" /></span>
            <h1 class="text-2xl font-extrabold sm:text-3xl">{{ i18n.pick(b.title) }}</h1>
          </div>
        }
      </div>
    </section>
    <div class="mx-auto -mt-8 max-w-4xl px-4 pb-12 sm:px-6 print:mt-0 print:max-w-none print:p-0 print:[zoom:0.72]">
      @if (b(); as b) {
        @let upcoming = b.date >= today;
        <div class="mb-4 hidden items-center justify-between gap-4 print:flex"><app-logo /><p class="text-lg font-extrabold">{{ i18n.pick(b.title) }}</p></div>
        <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card print:shadow-none [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
          <div class="flex items-center justify-between gap-4 px-5 py-4 sm:px-6 print:py-2" [class]="b.cancelledAt ? 'bg-slate-100' : kind().tint">
            <div class="min-w-0">
              <p class="text-xs text-slate-500">{{ i18n.x('Booking code', 'رقم الحجز') }}</p>
              <p class="font-mono text-2xl font-extrabold tracking-wider" [class]="b.cancelledAt ? 'text-slate-500' : kind().text" dir="ltr">{{ b.code }}</p>
              <span class="mt-2 inline-block rounded-full px-3 py-1 text-sm font-bold" [class]="b.cancelledAt ? 'bg-red-100 text-red-700' : upcoming ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'">{{ b.cancelledAt ? i18n.x('Cancelled', 'ملغى', 'Dibatalkan') : i18n.x(upcoming ? 'Upcoming' : 'Completed', upcoming ? 'قادم' : 'مكتمل') }}</span>
            </div>
            <div class="shrink-0 text-center">
              <svg class="h-28 w-28 print:h-24 print:w-24 rounded-xl bg-white p-2 shadow-sm" [class.opacity-20]="b.cancelledAt" [class.grayscale]="b.cancelledAt" role="img" [attr.aria-label]="i18n.x('QR code for booking', 'رمز QR للحجز', 'Kode QR pesanan') + ' ' + b.code" [attr.viewBox]="qr().box" shape-rendering="crispEdges"><path [attr.d]="qr().d" fill="#0f172a" /></svg>
              <p class="mt-1 text-[11px] text-slate-500">{{ b.cancelledAt ? i18n.x('Not valid', 'غير صالح', 'Tidak berlaku') : i18n.x('Show at check-in', 'أبرزه عند الوصول', 'Tunjukkan saat check-in') }}</p>
            </div>
          </div>
          @if (b.cancelledAt) {
            <div class="border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-800 sm:px-6" role="status">
              <p class="font-bold">{{ i18n.x('Cancelled on', 'أُلغي في', 'Dibatalkan pada') }} {{ i18n.date(b.cancelledAt.slice(0, 10)) }}</p>
              @if (b.cancelReason; as cr) { <p class="mt-0.5">{{ i18n.x('Reason', 'السبب', 'Alasan') }}: {{ reasonText(cr) }}</p> }
              <p class="mt-0.5">{{ b.refund ? i18n.x('Refund of', 'سيتم استرداد', 'Refund sebesar') + ' ' + (b.refund | price) + ' ' + i18n.x('goes back to your payment method in 3-7 business days.', 'إلى وسيلة الدفع خلال 3-7 أيام عمل.', 'akan dikembalikan ke metode pembayaran dalam 3-7 hari kerja.') : i18n.x('This booking was non-refundable: no refund.', 'هذا الحجز غير قابل للاسترداد: لا يوجد استرداد.', 'Pesanan ini tidak dapat direfund: tidak ada pengembalian dana.') }}</p>
            </div>
          }
          @if (b.rescheduledFrom && !b.cancelledAt) {
            <div class="border-t border-amber-100 bg-amber-50 px-5 py-3 text-sm text-amber-900 sm:px-6" role="status">
              <p class="font-bold">{{ i18n.x('Rescheduled from', 'أُعيدت جدولته من', 'Jadwal diubah dari') }} {{ i18n.date(b.rescheduledFrom) }}</p>
              <p class="mt-0.5">{{ b.rescheduleFee ? i18n.x('Change fee', 'رسوم التغيير', 'Biaya ubah jadwal') + ': ' + (b.rescheduleFee | price) : i18n.x('Free change: no fee.', 'تغيير مجاني: بلا رسوم.', 'Ubah jadwal gratis: tanpa biaya.') }}</p>
            </div>
          }
          <div class="relative border-t-2 border-dashed border-slate-200">
            <span class="absolute -start-3 -top-3 h-6 w-6 rounded-full bg-slate-100" aria-hidden="true"></span>
            <span class="absolute -end-3 -top-3 h-6 w-6 rounded-full bg-slate-100" aria-hidden="true"></span>
          </div>
          <div class="grid gap-6 break-inside-avoid p-5 sm:grid-cols-2 sm:p-6 print:grid-cols-2 print:gap-4 print:p-3">
            <section>
              <h2 class="mb-3 flex items-center gap-2 font-extrabold"><app-icon name="calendar" class="h-5 w-5 text-brand" />{{ i18n.x('Trip', 'الرحلة', 'Perjalanan') }}</h2>
              <p class="text-lg font-bold">{{ i18n.date(b.date) }}</p>
              <p class="mt-1 text-sm text-slate-500">{{ i18n.x('Booked on', 'تاريخ الحجز', 'Dipesan pada') }} {{ i18n.date(b.createdAt.slice(0, 10)) }}</p>
            </section>
            <section>
              <h2 class="mb-3 flex items-center gap-2 font-extrabold"><app-icon name="user" class="h-5 w-5 text-brand" />{{ i18n.x('Guest', 'الضيف', 'Tamu') }}</h2>
              <p class="font-bold">{{ b.guest.firstName }} {{ b.guest.lastName }}</p>
              <p class="mt-1 break-all text-sm text-slate-600" dir="ltr">{{ b.guest.email }}</p>
              <p class="text-sm text-slate-600" dir="ltr">{{ b.guest.phoneCode }} {{ b.guest.phone }}</p>
              @if (b.guest.requests.length) {
                <p class="mt-2 text-sm text-slate-500">{{ b.guest.requests.join(', ') }}</p>
              }
            </section>
          </div>
          @if (rows().length) {
            <section class="break-inside-avoid border-t border-slate-100 p-5 sm:p-6 print:p-3">
              <h2 class="mb-3 flex items-center gap-2 font-extrabold"><app-icon name="ticket" class="h-5 w-5 text-brand" />{{ i18n.x('Order details', 'تفاصيل الطلب', 'Rincian pesanan') }}</h2>
              <dl class="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 print:grid-cols-2 print:gap-y-2">
                @for (r of rows(); track r[0]) {
                  <div [class.sm:col-span-2]="r[0] === 'Address' || r[0] === 'Includes' || r[0] === 'Location'"><dt class="text-slate-500">{{ label(r[0]) }}</dt><dd class="font-bold">{{ r[1] }}</dd></div>
                }
              </dl>
              @for (f of b.detail?.flights ?? []; track $index) {
                <div class="mt-4 break-inside-avoid rounded-xl border border-slate-200 p-3 text-sm print:mt-2">
                  <p class="flex flex-wrap items-center justify-between gap-2 font-bold"><span class="flex items-center gap-2"><app-airline-logo [airline]="f.airline" size="h-9 w-9" />{{ i18n.pick(f.airline.name) }} · <span class="font-mono" dir="ltr">{{ f.number }}</span></span><span class="text-slate-500">{{ i18n.date(f.date) }}</span></p>
                  <p class="mt-3 flex items-center gap-3 text-lg font-extrabold" dir="ltr"><span>{{ f.departure }} <span class="text-sm font-bold text-brand">{{ f.from }}</span></span><app-icon name="plane" class="h-4 w-4 text-slate-400" /><span>{{ f.arrival }} <span class="text-sm font-bold text-brand">{{ f.to }}</span></span><span class="text-xs font-semibold text-slate-500">{{ (f.durationMin - f.durationMin % 60) / 60 }}{{ i18n.x('h', 'س', 'j') }} {{ f.durationMin % 60 }}{{ i18n.x('m', 'د', 'm') }}</span></p>
                  <p class="mt-1 text-xs text-slate-500">{{ i18n.t(cabinKey(f.cabin)) }} · {{ i18n.x('Baggage', 'الأمتعة', 'Bagasi') }} {{ f.baggageKg }} kg · {{ f.stops ? f.stops + ' ' + i18n.x('stop(s)', 'توقف', 'transit') : i18n.x('Direct', 'مباشر', 'Langsung') }}</p>
                  <dl class="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2 text-center text-xs">
                    <div><dt class="text-slate-500">{{ i18n.x('Terminal', 'المبنى', 'Terminal') }}</dt><dd class="font-bold">{{ (f.terminal ?? '').replace('Terminal ', '') }}</dd></div>
                    <div><dt class="text-slate-500">{{ i18n.x('Gate', 'البوابة', 'Gerbang') }}</dt><dd class="font-bold">{{ f.gate }}</dd></div>
                    <div><dt class="text-slate-500">{{ i18n.x('Boarding', 'الصعود', 'Boarding') }}</dt><dd class="font-bold" dir="ltr">{{ f.boarding }}</dd></div>
                  </dl>
                  <ul class="mt-3 space-y-1.5">
                    @for (seat of f.seats ?? []; track $index) {
                      <li class="flex items-center justify-between gap-2 text-xs"><span>{{ i18n.x('Passenger', 'المسافر', 'Penumpang') }} {{ $index + 1 }}{{ $index === 0 ? ' · ' + b.guest.firstName + ' ' + b.guest.lastName : '' }}</span><span class="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-sm font-extrabold text-brand" dir="ltr">{{ i18n.x('Seat', 'المقعد', 'Kursi') }} {{ seat }}</span></li>
                    }
                  </ul>
                  <app-flight-checkin [booking]="b" [leg]="$index" />
                </div>
              }
            </section>
          }
          @if (b.detail?.stay?.location; as loc) {
            <section class="break-inside-avoid border-t border-slate-100 p-5 sm:p-6 print:hidden">
              <h2 class="mb-3 flex items-center gap-2 font-extrabold"><app-icon name="map" class="h-5 w-5 text-brand" />{{ i18n.x('Location', 'الموقع', 'Lokasi') }}</h2>
              <p class="mb-3 text-sm text-slate-600">{{ i18n.pick(b.detail?.stay?.address!) }}</p>
              @if (mapHotel(); as h) {
                @defer (on viewport) {
                  <app-hotel-map class="h-64 sm:h-72" [pins]="[{ hotel: h, label: i18n.pick(h.name) }]" />
                } @placeholder { <div class="h-64 rounded-2xl bg-slate-100 sm:h-72" aria-hidden="true"></div> }
              }
              <div class="mt-3 flex flex-wrap gap-2">
                <a class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" target="_blank" rel="noopener noreferrer" [href]="'https://www.google.com/maps/dir/?api=1&destination=' + loc.lat + ',' + loc.lng">{{ i18n.x('Directions in Google Maps', 'الاتجاهات في خرائط جوجل', 'Rute di Google Maps') }}</a>
              </div>
            </section>
          }
          @if (b.review || (!b.cancelledAt && !upcoming)) {
            <section class="break-inside-avoid border-t border-slate-100 p-5 sm:p-6 print:p-3">
              <h2 class="mb-3 flex items-center gap-2 font-extrabold"><app-icon name="star" class="h-5 w-5 text-brand" />{{ i18n.x('Your review', 'تقييمك', 'Ulasan Anda') }}</h2>
              <app-booking-review [booking]="b" />
            </section>
          }
          @if (b.detail?.price; as p) {
            <section class="break-inside-avoid border-t border-slate-100 p-5 sm:p-6 print:p-3">
              <h2 class="mb-3 flex items-center gap-2 font-extrabold"><app-icon name="tag" class="h-5 w-5 text-brand" />{{ i18n.x('Price details', 'تفاصيل السعر', 'Rincian harga') }}</h2>
              <dl class="space-y-2 text-sm">
                <div class="flex justify-between gap-3"><dt class="text-slate-600">{{ unitLabel() }}</dt><dd><bdi>{{ p.unitPrice | price }}</bdi> × {{ p.units }}</dd></div>
                <div class="flex justify-between gap-3"><dt class="text-slate-600">{{ i18n.x('Subtotal', 'المجموع الفرعي', 'Subtotal') }}</dt><dd><bdi>{{ p.subtotal | price }}</bdi></dd></div>
                @if (p.discount) {
                  <div class="flex justify-between gap-3 text-emerald-700"><dt>{{ i18n.x('Promo', 'العرض', 'Promo') }} <span class="font-mono" dir="ltr">{{ b.detail?.promo }}</span></dt><dd>− <bdi>{{ p.discount | price }}</bdi></dd></div>
                }
                @if (p.pointsDiscount) {
                  <div class="flex justify-between gap-3 text-emerald-700"><dt>{{ i18n.x('Points', 'النقاط', 'Poin') }} ({{ p.points }})</dt><dd>− <bdi>{{ p.pointsDiscount | price }}</bdi></dd></div>
                }
                <div class="flex justify-between gap-3"><dt class="text-slate-600">{{ i18n.x('VAT 11%', 'ضريبة القيمة المضافة 11%', 'PPN 11%') }}</dt><dd><bdi>{{ p.taxes | price }}</bdi></dd></div>
              </dl>
            </section>
          }
          <div class="flex break-inside-avoid flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6 print:py-2">
            <p class="flex items-center gap-2 text-sm text-slate-600"><app-icon name="wallet" class="h-5 w-5 text-brand" />{{ method(b.method) }}</p>
            <p class="text-sm text-slate-500">{{ i18n.x('Total paid', 'الإجمالي المدفوع', 'Total dibayar') }} <bdi class="ms-2 text-2xl font-extrabold text-brand">{{ b.total | price }}</bdi></p>
          </div>
          <section class="break-inside-avoid border-t border-slate-100 p-5 sm:p-6 print:p-3">
            <h2 class="mb-3 flex items-center gap-2 font-extrabold"><app-icon name="shield" class="h-5 w-5 text-brand" />{{ i18n.x('Terms & conditions', 'الشروط والأحكام', 'Syarat & ketentuan') }}</h2>
            <ol class="space-y-2 text-sm text-slate-700">
              @for (r of rules(); track r[0]) {
                <li class="flex gap-2"><app-icon name="check" class="mt-0.5 h-4 w-4 shrink-0 text-brand" /><span>{{ i18n.x(r[0], r[1], r[2]) }}</span></li>
              }
            </ol>
            <p class="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">{{ i18n.x('Demo booking: not a real reservation and no payment was taken.', 'حجز تجريبي: ليس حجزاً حقيقياً ولم يتم أي دفع.', 'Pesanan demo: bukan reservasi sungguhan dan tidak ada pembayaran yang diproses.') }}</p>
          </section>
        </div>
        @if (confirming()) {
          <div class="mt-5 rounded-2xl border border-red-200 bg-white p-5 shadow-card print:hidden" id="cancel-panel" tabindex="-1" role="alertdialog" aria-labelledby="cancel-title">
            <h2 id="cancel-title" class="font-extrabold text-red-700">{{ i18n.x('Cancel this booking?', 'إلغاء هذا الحجز؟', 'Batalkan pesanan ini?') }}</h2>
            <p class="mt-1 text-sm text-slate-700">{{ refund() ? i18n.x('You will get a refund of', 'ستسترد مبلغ', 'Kamu akan menerima refund sebesar') + ' ' + (refund() | price) + '.' : i18n.x('This booking is non-refundable: you will not get your money back.', 'هذا الحجز غير قابل للاسترداد: لن تستعيد أموالك.', 'Pesanan ini tidak dapat direfund: uang tidak dikembalikan.') }}</p>
            <fieldset class="mt-4">
              <legend class="text-sm font-bold">{{ i18n.x('Why are you cancelling?', 'لماذا تلغي الحجز؟', 'Kenapa dibatalkan?') }}</legend>
              <div class="mt-2 grid gap-2 sm:grid-cols-2">
                @for (r of reasons; track r[0]) {
                  <label class="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-50">
                    <input type="radio" name="cancel-reason" class="accent-brand" [value]="r[0]" [checked]="reason() === r[0]" (change)="reason.set(r[0])" />{{ i18n.x(r[1], r[2], r[3]) }}
                  </label>
                }
              </div>
              @if (reason() === 'other') {
                <textarea class="field mt-2 text-sm" rows="2" maxlength="200" [placeholder]="i18n.x('Tell us more (optional)', 'أخبرنا بالمزيد (اختياري)', 'Ceritakan singkat (opsional)')" (input)="note.set($any($event.target).value)"></textarea>
              }
            </fieldset>
            <div class="mt-4 flex flex-wrap gap-3">
              <button type="button" class="btn bg-red-600 text-white hover:bg-red-700" [disabled]="!reason()" (click)="cancel(b.code)">{{ i18n.x('Yes, cancel booking', 'نعم، ألغِ الحجز', 'Ya, batalkan pesanan') }}</button>
              <button type="button" class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" (click)="confirming.set(false)">{{ i18n.x('Keep booking', 'إبقاء الحجز', 'Tidak, pertahankan') }}</button>
            </div>
          </div>
        }
        @if (moving()) {
          <div class="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950 print:hidden" id="move-panel" tabindex="-1" role="dialog" [attr.aria-label]="i18n.x('Reschedule booking', 'تغيير موعد الحجز', 'Ubah jadwal pesanan')">
            <p class="font-extrabold">{{ i18n.x('Reschedule booking', 'تغيير موعد الحجز', 'Ubah jadwal pesanan') }}</p>
            <p class="mt-1 text-sm">{{ i18n.x('Pick a new start date; every date in this booking moves by the same number of days. You can change the schedule once.', 'اختر تاريخ بدء جديداً؛ تنتقل كل التواريخ بنفس عدد الأيام. يمكنك تغيير الموعد مرة واحدة.', 'Pilih tanggal mulai baru; semua tanggal di pesanan ikut bergeser sama jauh. Jadwal hanya bisa diubah sekali.') }}</p>
            <p class="mt-1 text-sm font-bold">{{ refund() ? i18n.x('Flexible rate: no change fee.', 'سعر مرن: بلا رسوم تغيير.', 'Tarif fleksibel: tanpa biaya ubah jadwal.') : i18n.x('Non-flexible rate: change fee 10% of the total', 'سعر غير مرن: رسوم التغيير 10% من الإجمالي', 'Tarif tidak fleksibel: biaya ubah jadwal 10% dari total') + ' (' + (fee(b) | price) + ').' }}</p>
            <label class="mt-3 block text-sm font-semibold" for="new-date">{{ i18n.x('New date', 'التاريخ الجديد', 'Tanggal baru') }}</label>
            <input id="new-date" type="date" class="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2" [min]="minDate" [value]="newDate()" (input)="newDate.set($any($event.target).value)" />
            <div class="mt-4 flex flex-wrap gap-3">
              <button type="button" class="btn-primary" [disabled]="!validDate(b)" (click)="move(b.code)">{{ i18n.x('Confirm new date', 'تأكيد التاريخ الجديد', 'Konfirmasi tanggal baru') }}</button>
              <button type="button" class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" (click)="moving.set(false)">{{ i18n.x('Keep current date', 'إبقاء التاريخ', 'Tetap pada tanggal ini') }}</button>
            </div>
          </div>
        }
        <div class="mt-5 flex flex-wrap gap-3 print:hidden">
          <button type="button" class="btn-primary" [class.hidden]="b.cancelledAt" (click)="print()">{{ i18n.x('Print e-ticket', 'طباعة التذكرة', 'Cetak e-tiket') }}</button>
          <a routerLink="/bookings" class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">{{ 'back' | t }}</a>
          @if (!b.cancelledAt) {
            <button type="button" class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" (click)="share(b)">{{ i18n.x('Share', 'مشاركة', 'Bagikan') }}</button>
          }
          @if (!b.cancelledAt && upcoming) {
            <button type="button" class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" (click)="calendar(b)">{{ i18n.x('Add to calendar', 'أضف إلى التقويم', 'Tambah ke kalender') }}</button>
          }
          @if (!b.cancelledAt && upcoming && !b.rescheduledFrom && !moving() && !confirming()) {
            <button type="button" class="btn border border-amber-300 bg-white text-amber-800 hover:bg-amber-50" (click)="openMove(b)">{{ i18n.x('Reschedule', 'تغيير الموعد', 'Ubah jadwal') }}</button>
          }
          @if (!b.cancelledAt && upcoming && !confirming() && !moving()) {
            <button type="button" class="btn border border-red-300 bg-white text-red-700 hover:bg-red-50" (click)="open()">{{ i18n.x('Cancel booking', 'إلغاء الحجز', 'Batalkan pesanan') }}</button>
          }
        </div>
        <p class="mt-3 text-sm font-semibold text-emerald-700 print:hidden" role="status">{{ notice() }}</p>
      } @else {
        <div class="rounded-2xl bg-white p-8 text-center shadow-card">
          <p class="font-bold">{{ i18n.x('Booking not found.', 'لم يتم العثور على الحجز.', 'Pesanan tidak ditemukan.') }}</p>
          <a routerLink="/bookings" class="btn-primary mt-4">{{ 'nav.bookings' | t }}</a>
        </div>
      }
    </div>
  `,
})
export default class BookingDetail {
  protected readonly i18n = inject(I18nService);
  protected readonly today = isoDate();
  protected readonly qr = computed(() => qrPath(this.b()?.code ?? ''));
  protected readonly rows = computed<[string, string][]>(() => {
    const x = this.i18n.x.bind(this.i18n);
    const d = this.b()?.detail;
    const out: [string, string][] = [];
    if (d?.stay) {
      const st = d.stay;
      const adults = st.rooms.reduce((n, r) => n + r.adults, 0);
      const kids = st.rooms.reduce((n, r) => n + r.childAges.length, 0);
      out.push(
        ['Check-in', `${this.i18n.date(st.checkIn)} · 14:00`],
        ['Check-out', `${this.i18n.date(st.checkOut)} · 12:00`],
        ['Nights', `${st.nights}`],
        ['Rooms', `${st.rooms.length}`],
        ['Guests', x(`${adults} adult(s)`, `${adults} بالغ`, `${adults} dewasa`) + (kids ? x(`, ${kids} child(ren)`, `، ${kids} طفل`, `, ${kids} anak`) : '')],
        ['Room', `${this.i18n.pick(st.room)} · ${this.i18n.pick(st.bed)}`],
        ...(st.roomNos?.length ? [['RoomNo', st.roomNos.join(', ')] as [string, string]] : []),
        ['Meals', this.i18n.t(('meal.' + st.meal) as TranslationKey)],
        ['Cancellation', st.freeCancellation ? x('Free cancellation', 'إلغاء مجاني', 'Gratis pembatalan') : x('Non-refundable', 'غير قابل للاسترداد', 'Tidak dapat direfund')],
        ['Address', this.i18n.pick(st.address)],
      );
    }
    if (d?.flights) out.push(['Passengers', `${d.passengers}`], ['Flights', `${d.flights.length}`]);
    if (d?.service) {
      const kind = this.b()!.kind ?? 'car';
      const labels = SERVICE_LABELS[kind] ?? [];
      this.i18n.pick(d.service.detail).split(' · ').forEach((part, i) => out.push([labels[i] ?? 'Details', part]));
      out.push([`Qty-${kind}`, `${d.service.units}`]);
      for (const [k, v] of d.service.info ?? []) out.push([k, v]);
    }
    return out;
  });
  protected cabinKey = (c: string) => ('cabin.' + c) as TranslationKey;
  protected label(k: string) {
    const L: Record<string, [string, string, string]> = {
      'Check-in': ['Check-in', 'تسجيل الدخول', 'Check-in'], 'Check-out': ['Check-out', 'تسجيل الخروج', 'Check-out'],
      Nights: ['Nights', 'عدد الليالي', 'Lama menginap (malam)'], Rooms: ['Rooms', 'عدد الغرف', 'Jumlah kamar'], Guests: ['Guests', 'الضيوف', 'Tamu'],
      Room: ['Room type', 'نوع الغرفة', 'Tipe kamar'], RoomNo: ['Room number', 'رقم الغرفة', 'Nomor kamar'], Meals: ['Meals', 'الوجبات', 'Makan'], Cancellation: ['Cancellation', 'الإلغاء', 'Pembatalan'], Address: ['Address', 'العنوان', 'Alamat'],
      Passengers: ['Passengers', 'المسافرون', 'Jumlah penumpang'], Flights: ['Flight legs', 'عدد الرحلات', 'Jumlah penerbangan'],
      Details: ['Details', 'التفاصيل', 'Detail'],
      Location: ['Pick-up / return', 'الاستلام / التسليم', 'Lokasi ambil / kembali'], Period: ['Rental period', 'فترة الإيجار', 'Periode sewa'],
      Train: ['Train', 'القطار', 'Kereta'], Schedule: ['Departure – arrival', 'المغادرة – الوصول', 'Berangkat – tiba'], Class: ['Class', 'الدرجة', 'Kelas'],
      Hotel: ['Destination', 'الوجهة', 'Tujuan'], Vehicle: ['Vehicle', 'المركبة', 'Kendaraan'], Pickup: ['Pick-up time', 'وقت الاستلام', 'Waktu jemput'], Extras: ['Extras', 'إضافات', 'Tambahan'],
      Duration: ['Duration', 'المدة', 'Durasi'], Includes: ['Includes', 'يشمل', 'Termasuk'], City: ['City', 'المدينة', 'Kota'], Languages: ['Languages', 'اللغات', 'Bahasa'],
      'Qty-car': ['Rental days', 'أيام الإيجار', 'Lama sewa (hari)'], 'Qty-train': ['Passengers', 'المسافرون', 'Jumlah penumpang'], 'Qty-taxi': ['Trips', 'الرحلات', 'Jumlah perjalanan'],
      'Qty-tour': ['Participants', 'المشاركون', 'Jumlah peserta'], 'Qty-guide': ['Days', 'الأيام', 'Jumlah hari'],
      Voucher: ['Voucher no.', 'رقم القسيمة', 'No. voucher'], Plate: ['Plate number', 'رقم اللوحة', 'Plat nomor'], Coach: ['Coach', 'العربة', 'Gerbong'], Seats: ['Seats', 'المقاعد', 'Kursi'], Platform: ['Platform', 'الرصيف', 'Jalur'],
      Driver: ['Driver', 'السائق', 'Sopir'], Phone: ['Contact', 'للتواصل', 'Kontak'], PIN: ['Pick-up PIN', 'رمز الاستلام', 'PIN penjemputan'], Guide: ['Guide', 'المرشد', 'Pemandu'],
    };
    return this.i18n.x(...L[k]);
  }
  protected readonly unitLabel = computed(() => {
    const x = this.i18n.x.bind(this.i18n);
    const d = this.b()?.detail;
    return d?.stay ? x('Price per room per night', 'السعر لكل غرفة لكل ليلة', 'Harga per kamar per malam') : d?.flights ? x('Price per passenger', 'السعر لكل مسافر', 'Harga per penumpang') : x('Unit price', 'سعر الوحدة', 'Harga satuan');
  });
  protected readonly confirming = signal(false);
  protected readonly refund = computed(() => { const b = this.b(); return b ? refundFor(b) : 0; });
  protected readonly reasons = REASONS;
  protected readonly reason = signal('');
  protected readonly note = signal('');
  protected open() { this.reason.set(''); this.note.set(''); this.moving.set(false); this.confirming.set(true); this.focus('cancel-panel'); }
  protected readonly kind = computed(() => { const b = this.b(); return b ? kindOf(b) : KINDS.hotel; });
  protected readonly heroBg = computed(() => (this.b()?.cancelledAt ? 'bg-slate-500' : this.kind().bg));
  protected readonly notice = signal('');
  private focus(id: string) { setTimeout(() => document.getElementById(id)?.focus(), 0); }
  private flash(text: string) { this.notice.set(text); setTimeout(() => this.notice.set(''), 2500); }
  protected readonly minDate = isoDate(1);
  protected readonly moving = signal(false);
  protected readonly newDate = signal('');
  protected openMove(b: Booking) { this.newDate.set(''); this.confirming.set(false); this.moving.set(true); this.focus('move-panel'); }
  protected fee = (b: Booking) => Math.round(b.total * 0.1);
  protected validDate = (b: Booking) => this.newDate() >= this.minDate && this.newDate() !== b.date;
  protected move(code: string) {
    if (this.store.reschedule(code, this.newDate()) === null) return;
    this.moving.set(false);
    this.flash(this.i18n.x('Schedule updated.', 'تم تحديث الموعد.', 'Jadwal diperbarui.'));
  }
  protected calendar(b: Booking) {
    const blob = new Blob([bookingIcs(b, this.i18n.pick(b.title), location.href)], { type: 'text/calendar' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `singgah-${b.code}.ics` });
    a.click();
    URL.revokeObjectURL(a.href);
  }
  protected async share(b: Booking) {
    const data = { title: this.i18n.pick(b.title), text: `${this.i18n.pick(b.title)} · ${b.code}`, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); this.flash(this.i18n.x('Link copied.', 'تم نسخ الرابط.', 'Tautan disalin.')); }
    } catch { }
  }
  protected cancel(code: string) {
    const r = this.reason();
    if (!r) return;
    this.store.cancel(code, { code: r, ...(r === 'other' && this.note().trim() && { note: this.note().trim() }) });
    this.confirming.set(false);
  }
  protected reasonText(r: { code: string; note?: string }) {
    const row = REASONS.find((x) => x[0] === r.code);
    return r.note ?? (row && r.code !== 'none' ? this.i18n.x(row[1], row[2], row[3]) : this.i18n.x('Not given', 'لم يُذكر', 'Tidak disebutkan'));
  }
  protected readonly print = () => window.print();
  protected readonly icon = () => this.kind().icon;
  protected readonly rules = (): [string, string, string][] => RULES[this.b()?.kind ?? 'hotel'].concat(COMMON);
  protected method = (m: PaymentMethod) => ({ card: this.i18n.x('Card', 'بطاقة'), qris: 'QRIS', ewallet: 'E-wallet', va: 'Virtual Account', installment: this.i18n.x('Installments', 'التقسيط') })[m];
  private readonly store = inject(BookingStore);
  private readonly data = inject(MockDataService);
  private readonly code = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('code'))));
  protected readonly mapHotel = computed(() => { const slug = this.b()?.detail?.stay?.slug; return slug ? this.data.hotelBySlug(slug) : undefined; });
  protected readonly b = computed(() => this.store.bookings().find((x) => x.code === this.code()));
}
