import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, HostListener, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { MobileHeaderComponent } from '../mobile-header/mobile-header.component';
import { MobileNavbarComponent } from '../mobile-navbar/mobile-navbar.component';

// Hosted by IT-Recht Kanzlei, so legal updates go live without a deploy
const LEGAL_TEXT_URL = 'https://itrk.legal/l/7j1e-f4-5gt8-4b80s-informal-iframe.html';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [
    HeaderComponent,
    FooterComponent,
    TranslatePipe,
    MobileHeaderComponent,
    MobileNavbarComponent,
  ],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.scss',
})
export class PrivacyPolicyComponent implements OnInit {
  isMobileMenuOpen = false;
  showBackToTop = false;

  readonly legalTextUrl = LEGAL_TEXT_URL;
  readonly legalText = signal<string | null>(null);
  readonly loadFailed = signal(false);

  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  constructor(private router: Router) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    const atBottom =
      window.pageYOffset + window.innerHeight >= document.body.scrollHeight;
    this.showBackToTop = atBottom;
  }

  ngOnInit() {
    window.scrollTo(0, 0);
    this.loadLegalText();
  }

  private loadLegalText(): void {
    this.http
      .get(LEGAL_TEXT_URL, { responseType: 'text' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (html) => {
          const text = this.extractLegalText(html);
          this.legalText.set(text);
          this.loadFailed.set(!text);
        },
        error: () => this.loadFailed.set(true),
      });
  }

  /** Returns the page body without its <h1>, because the template already renders a translated one. */
  private extractLegalText(html: string): string {
    const { body } = new DOMParser().parseFromString(html, 'text/html');
    body.querySelector('h1')?.remove();
    return body.innerHTML.trim();
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goBack(): void {
    this.router.navigate(['/']).then(() => {
      requestAnimationFrame(() => {
        const originalBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';

        const element = document.getElementById('contact-section');
        if (element) {
          element.scrollIntoView({ behavior: 'auto', block: 'start' });
        }

        requestAnimationFrame(() => {
          document.documentElement.style.scrollBehavior = originalBehavior;
        });
      });
    });
  }
}
