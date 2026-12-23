import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/services/i18n.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-xl px-4 py-20 text-center">
      <p class="text-6xl font-extrabold text-brand" dir="ltr">404</p>
      <h1 class="mt-3 text-2xl font-extrabold">{{ i18n.x('Page not found', 'الصفحة غير موجودة', 'Halaman tidak ditemukan') }}</h1>
      <p class="mt-2 text-slate-500">{{ i18n.x('The link may be wrong or the page has moved.', 'ربما الرابط خاطئ أو نُقلت الصفحة.', 'Tautan mungkin salah atau halaman sudah dipindahkan.') }}</p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <a routerLink="/" class="btn-primary">{{ i18n.x('Back to home', 'العودة للرئيسية', 'Kembali ke beranda') }}</a>
        <a routerLink="/hotels/search" class="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">{{ i18n.x('Browse hotels', 'تصفح الفنادق', 'Cari hotel') }}</a>
      </div>
    </section>
  `,
})
export default class NotFound {
  protected readonly i18n = inject(I18nService);
}
