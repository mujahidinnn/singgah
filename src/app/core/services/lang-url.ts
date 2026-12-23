import { Injectable, inject, untracked } from '@angular/core';
import { DefaultUrlSerializer, UrlSerializer, UrlTree } from '@angular/router';
import { I18nService, Lang } from './i18n.service';

const PREFIX = /^\/(en|ar|id)(?=[/?#]|$)/;

export const stripLang = (url: string) => url.replace(PREFIX, '') || '/';

@Injectable()
export class LangUrlSerializer extends DefaultUrlSerializer implements UrlSerializer {
  private readonly i18n = inject(I18nService);

  override parse(url: string): UrlTree {
    const lang = PREFIX.exec(url)?.[1];
    if (lang) untracked(() => this.i18n.lang.set(lang as Lang));
    return super.parse(stripLang(url).replace(/^(?=[?#])/, '/'));
  }

  override serialize(tree: UrlTree): string {
    return `/${this.i18n.lang()}${super.serialize(tree)}`;
  }
}
