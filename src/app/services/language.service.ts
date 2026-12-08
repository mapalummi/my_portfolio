import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

/**
 * LanguageService manages the application's language state.
 * Provides methods to switch languages, persist selection, and observe language changes.
 */
@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  /** Key used for storing the selected language in localStorage. */
  private readonly STORAGE_KEY = 'selectedLanguage';
  /** Subject tracking whether English is currently selected. */
  private isEnglishSubject = new BehaviorSubject<boolean>(true);
  /** Observable for components to react to language changes. */
  public isEnglish$ = this.isEnglishSubject.asObservable();
  private readonly document = inject(DOCUMENT);

  /**
   * Creates an instance of LanguageService.
   * Initializes the language based on localStorage or defaults to English.
   * @param translate Service for handling translations.
   */
  constructor(private translate: TranslateService) {
    this.initializeLanguage();
  }

  /**
   * Initializes the language from localStorage or defaults to English.
   * Sets the translation service and updates the subject.
   * @private
   */
  private initializeLanguage(): void {
    this.applyLanguage(this.getCurrentLanguage());
  }

  /**
   * Sets the application language to English and persists the selection.
   */
  setEnglish(): void {
    localStorage.setItem(this.STORAGE_KEY, 'en');
    this.applyLanguage('en');
  }

  /**
   * Sets the application language to German and persists the selection.
   */
  setGerman(): void {
    localStorage.setItem(this.STORAGE_KEY, 'de');
    this.applyLanguage('de');
  }

  /**
   * Gets the currently selected language from localStorage.
   * @returns The language code ('en' or 'de').
   */
  getCurrentLanguage(): 'en' | 'de' {
    // Only trust known values; anything else in localStorage falls back to English
    return localStorage.getItem(this.STORAGE_KEY) === 'de' ? 'de' : 'en';
  }

  /**
   * Returns whether the current language is English.
   * @returns True if English is selected, false otherwise.
   */
  isCurrentlyEnglish(): boolean {
    return this.isEnglishSubject.value;
  }

  /**
   * Switches translations and keeps <html lang> in sync,
   * so screen readers and search engines know the page language.
   */
  private applyLanguage(language: 'en' | 'de'): void {
    this.translate.use(language);
    this.document.documentElement.lang = language;
    this.isEnglishSubject.next(language === 'en');
  }
}
