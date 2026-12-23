import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const LANGS = ['id', 'en', 'ar'];

const SITE = 'https://singgah.mujahidin.my.id';
const dir = 'dist/singgah/browser';
const html = readFileSync(`${dir}/index.html`, 'utf8');

const META = {
  id: { dir: 'ltr', locale: 'id_ID', title: 'Menginap dan terbang, cukup sekali pesan | Singgah', description: 'Bandingkan dan pesan hotel, tiket pesawat, sewa mobil, dan tiket kereta ke Bali, Jakarta, Yogyakarta, Bandung, Lombok, dan Labuan Bajo. Prototipe demo untuk portofolio.' },
  en: { dir: 'ltr', locale: 'en_US', title: 'Stays and flights, one booking away | Singgah', description: 'Compare and book hotels, flights, car rentals and train tickets across Bali, Jakarta, Yogyakarta, Bandung, Lombok and Labuan Bajo. Demo prototype for portfolio purposes.' },
  ar: { dir: 'rtl', locale: 'ar_SA', title: 'إقامتك ورحلتك بحجز واحد | سنجاه', description: 'قارن واحجز الفنادق والرحلات وتأجير السيارات وتذاكر القطار في بالي وجاكرتا ويوغياكارتا وباندونغ ولومبوك. نموذج تجريبي لأغراض معرض الأعمال.' },
};

for (const [lang, m] of Object.entries(META)) {
  const url = `${SITE}/${lang}/`;
  const image = `${SITE}/og-image-${lang}.jpg`;
  const alt = ['id', 'en', 'ar', 'x-default'].map((l) => `  <link rel="alternate" hreflang="${l}" href="${SITE}/${l === 'x-default' ? 'id' : l}/">\n`).join('');
  const out = html
    .replace('<html lang="id" dir="ltr"', `<html lang="${lang}" dir="${m.dir}"`)
    .replace(/<title>.*?<\/title>/, `<title>${m.title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${m.description}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${m.title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${m.description}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${image}$2`)
    .replace(/(<meta property="og:locale" content=")[^"]*(")/, `$1${m.locale}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${m.title}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${m.description}$2`)
    .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${image}$2`)
    .replace('</head>', `${alt}</head>`);
  mkdirSync(`${dir}/${lang}`, { recursive: true });
  writeFileSync(`${dir}/${lang}/index.html`, out);
}
console.log('lang index: id, en, ar');

const slugs = [...readFileSync('src/app/core/data/hotels.mock.ts', 'utf8').matchAll(/^\s*\['([a-z0-9-]+)', '[a-z-]+',/gm)].map((m) => `/hotels/${m[1]}`);
const pages = ['/', '/hotels/search', '/flights/search', '/car-rental', '/trains', '/tracker', '/transfers', '/tours', '/guides', ...slugs];
const lastmod = new Date().toISOString().slice(0, 10);
const loc = (l, p) => `${SITE}/${l}${p === '/' ? '/' : p}`;
const urls = pages.flatMap((p) => LANGS.map((l) => `  <url><loc>${loc(l, p)}</loc><lastmod>${lastmod}</lastmod>\n` +
  [...LANGS, 'x-default'].map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${loc(a === 'x-default' ? 'id' : a, p)}"/>\n`).join('') + '  </url>'));
writeFileSync(`${dir}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`sitemap: ${urls.length} url`);
