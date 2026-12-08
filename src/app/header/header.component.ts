import { Component, Output, EventEmitter, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../services/language.service';
import { SocialbarComponent } from '../main-page/hero-section/socialbar/socialbar.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [TranslatePipe, SocialbarComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly languageService = inject(LanguageService);
  readonly isEnglish = this.languageService.isEnglish;

  // NOTE: NEU:
  hoveredLinks = new Set<string>();

  markAsHovered(linkName: string) {
    this.hoveredLinks.add(linkName);
  }

  /**
   * Emits an event to close the menu.
   */
  @Output() closeMenu = new EventEmitter<void>();

  /**
   * Sets the language to English.
   */
  setEnglish(): void {
    this.languageService.setEnglish();
  }

  /**
   * Sets the language to German.
   */
  setGerman(): void {
    this.languageService.setGerman();
  }
}
