# Singgah

Situs pemesanan hotel, tiket pesawat, sewa mobil, kereta, taksi, paket wisata, dan pemandu (demo portofolio).
Angular 22 (standalone, signals) + Tailwind CSS 3. Semua data fiktif.

Domain produksi: <https://singgah.mujahidin.my.id>

## Tampilan

| Beranda | Hasil hotel |
|---|---|
| ![Beranda](docs/screenshots/beranda.jpg) | ![Hasil hotel](docs/screenshots/hasil-hotel.jpg) |
| **Pesanan Saya** | **E-tiket** |
| ![Pesanan Saya](docs/screenshots/pesanan.jpg) | ![E-tiket](docs/screenshots/e-tiket.jpg) |

<p align="center"><img src="docs/screenshots/e-tiket-mobile.jpg" alt="E-tiket di ponsel" width="260"></p>

## Menjalankan

Butuh Node `^24.15.0` dan npm 11 (`nvm use` membaca `.nvmrc`).

```bash
npm install
npm start                 # http://localhost:4200
npm test -- --watch=false # unit test (vitest)
npm run e2e               # Playwright; sekali saja: npx playwright install chromium
npm run build             # ng build + scripts/lang-index.mjs
```

## Fitur

| Area | Isi |
|---|---|
| Pencarian | Hotel (filter, peta, galeri, bandingkan sampai 3 hotel), pesawat (pergi-pulang, multi-kota), sewa mobil, kereta, pelacak penerbangan; palet pencarian global `Ctrl+K` |
| Layanan | Taksi bandara/hotel `/transfers`, paket wisata `/tours`, pemandu `/guides` |
| Checkout | Data tamu, QRIS / e-wallet / Virtual Account / kartu / cicilan, kode promo, PPN 11%, patungan + bagikan WhatsApp |
| Pesanan Saya `/bookings` | Filter status dan jenis, warna per jenis, rekap alasan pembatalan, saldo poin loyalitas |
| Perjalanan Saya `/trips` | Garis waktu semua pesanan yang akan datang (check-in/out hotel, tiap penerbangan) dengan hitung mundur |
| Detail pesanan `/bookings/:code` | E-tiket dengan QR, rincian (kursi, kamar, gerbong, dll.), syarat & ketentuan, cetak A4, tambah ke kalender (.ics), bagikan, ubah jadwal (sekali), batalkan dengan alasan + refund, peta lokasi hotel + rute, check-in online + pilih kursi + boarding pass ber-QR, ulasan setelah perjalanan selesai |
| Lainnya | Favorit `/wishlist`, Baru dilihat, 3 bahasa (id, en, ar/RTL), mata uang, halaman 404 `noindex` |

Pesanan contoh `SGDEMO01`–`SGDEMO08` (satu per jenis, plus satu hotel yang sudah selesai untuk ulasan dan poin) selalu ada. Pesanan disimpan di `localStorage`, jadi rekap dan tautan hanya berlaku di browser yang sama. Nomor kursi, kamar, gerbong, sopir, dan plat disimulasikan dari kode pesanan.

Poin loyalitas: 1 poin per 1 SAR dari pesanan yang sudah selesai; di checkout 1 poin = 0,05 SAR dengan batas 30% dari harga.

Kode promo: `SINGGAH10`, `SAVE15`, `FLY12`, `BALI20`, `WEEKEND8`, `FAMILY10`.

## Struktur

```
src/app/
  core/       data/ (mock), models/, services/ (store, i18n, booking-seed, booking-ics)
  features/   home, search-results, hotel-detail, checkout, bookings, services, ...
  shared/     components/ (select, icon, logo, airline-logo), pipes/, directives/
e2e/          tes Playwright (pesan -> tiket -> batal -> rekap, filter, ubah jadwal, 404)
scripts/      lang-index.mjs (index per bahasa + sitemap)
```

## Aksesibilitas

Diperiksa otomatis dengan axe-core (WCAG 2.1 A/AA + best practice) di 22 halaman (id, en, ar) dan di keadaan dialog/panel terbuka: `npx playwright test e2e/a11y.spec.ts`. Isinya antara lain: nama aksesibel yang memuat teks yang terlihat, kontras 4,5:1, urutan heading, pengumuman judul halaman saat pindah rute, fokus berpindah ke panel/dialog yang dibuka, `aria-pressed`/`aria-current`/`aria-live` pada filter, langkah, dan hasil, serta tabel perbandingan dengan caption dan header bernama.

## Bahasa

URL `/id/…`, `/en/…`, `/ar/…`. Terjemahan Indonesia ada di `src/app/core/services/id.ts`: `ID_DICT` (kunci kamus) dan `ID_TEXT` (teks inline dan data, dikunci dengan teks Inggris). Teks tanpa padanan jatuh ke Inggris. Teks inline: `i18n.x(en, ar, id?)`.

## SEO dan deploy

- `npm run build` membuat `dist/singgah/browser/{id,en,ar}/index.html` dengan meta per bahasa, dan `sitemap.xml` (halaman publik + semua hotel × 3 bahasa). OG image: `public/og-image-{id,en,ar}.jpg` (1200×630).
- Halaman privat (`/checkout`, `/bookings`, `/wishlist`) dan 404 bertanda `noindex`. Server statis tetap menjawab 404 dengan status 200.
- Domain tertulis di `src/index.html`, `src/app/app.ts`, `scripts/lang-index.mjs`, `public/robots.txt`.
- Vercel: `vercel.json` sudah mengatur build (`npm run build`, output `dist/singgah/browser`), fallback SPA per bahasa (`/id/*`, `/en/*`, `/ar/*` ke index bahasa masing-masing, path tanpa awalan ke `/id`), cache panjang untuk berkas ber-hash, dan header keamanan dasar. DNS: CNAME `singgah` ke nilai yang diberikan Vercel.
- Server lain harus melayani fallback SPA per bahasa dan sebaiknya mengaktifkan gzip/brotli. Contoh nginx:

```nginx
location /id/ { try_files $uri /id/index.html; }
location /en/ { try_files $uri /en/index.html; }
location /ar/ { try_files $uri /ar/index.html; }
location / { try_files $uri /id/index.html; }
```

## Performa

- Foto Unsplash disimpan lokal sebagai WebP dalam 4 lebar di `public/photos/` (dibuat `python3 scripts/fetch-photos.py`, butuh Pillow; jalankan ulang bila menambah ID foto). `photo()` dan `thumb()` di `core/data/destinations.mock.ts` memilih lebar terkecil yang cukup.
- Bagian bawah beranda (promo, hotel pilihan + peta Leaflet, testimoni) dimuat dengan `@defer (on viewport)`; foto hero beranda di-preload dari `index.html`. Rute dimuat lazy.
- Lighthouse (mobile, simulasi): beranda performa 69, aksesibilitas 100, SEO 100, CLS 0.

## Catatan

- Foto dari Unsplash (lokal) dan Wikimedia Commons (foto mobil, masih dimuat dari sana); logo maskapai dibuat generik (bukan logo resmi). Ganti sebelum dipublikasikan sungguhan.
- Kontak, akun sosial, harga, dan pesanan adalah placeholder.
- Cetak memakai `zoom` di CSS (Chrome/Edge, Firefox 126+).
