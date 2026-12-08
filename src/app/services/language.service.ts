import { Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { Language } from './language.model';

const LANGUAGE_STORAGE_KEY = 'selectedLanguage';

/**
 * Holds the current UI language, persists the visitor's choice
 * and keeps translations and <html lang> in sync.
 */
@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);

  private readonly currentLanguage = signal<Language>(this.readStoredLanguage());

  /** Read-only, so the language can only change through setEnglish()/setGerman(), which also persist it. */
  readonly language = this.currentLanguage.asReadonly();
  readonly isEnglish = computed(() => this.currentLanguage() === 'en');

  constructor() {
    this.applyLanguage(this.currentLanguage());
  }

  setEnglish(): void {
    this.setLanguage('en');
  }

  setGerman(): void {
    this.setLanguage('de');
  }

  private setLanguage(language: Language): void {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    this.currentLanguage.set(language);
    this.applyLanguage(language);
  }

  /** Switches translations and <html lang>, so screen readers and search engines know the page language. */
  private applyLanguage(language: Language): void {
    this.translate.use(language);
    this.document.documentElement.lang = language;
  }

  private readStoredLanguage(): Language {
    // Only trust known values; anything else falls back to German (main audience)
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'de';
  }
}
