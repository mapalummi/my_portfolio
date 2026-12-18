import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

const SITE_URL = 'https://marcopalummieri.de';
const DEFAULT_TITLE = 'Marco Palummieri – Freelance Webentwickler in Düsseldorf';

/**
 * Runs after every navigation and keeps <title> and the canonical link in sync with the route,
 * so search engines don't treat subpages as duplicates of the home page.
 */
@Injectable({
  providedIn: 'root',
})
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.title.setTitle(this.buildTitle(snapshot) ?? DEFAULT_TITLE);
    this.updateCanonicalUrl(snapshot.url);
  }

  private updateCanonicalUrl(routerUrl: string): void {
    const path = routerUrl.split(/[?#]/)[0];
    this.getCanonicalLink().setAttribute('href', `${SITE_URL}${path}`);
  }

  // Created here instead of in index.html, so no page ever starts with the home page's canonical
  private getCanonicalLink(): HTMLLinkElement {
    const existing = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (existing) return existing;

    const link = this.document.createElement('link');
    link.rel = 'canonical';
    return this.document.head.appendChild(link);
  }
}
