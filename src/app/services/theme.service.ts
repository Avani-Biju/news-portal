import { Injectable, signal } from '@angular/core';

type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly storageKey = 'news-portal-theme';
  readonly isDarkMode = signal(this.getInitialTheme() === 'dark');

  constructor() {
    this.applyTheme(this.isDarkMode() ? 'dark' : 'light');
  }

  toggleTheme(): void {
    const nextTheme: ThemeMode = this.isDarkMode() ? 'light' : 'dark';
    this.isDarkMode.set(nextTheme === 'dark');
    this.applyTheme(nextTheme);
  }

  private getInitialTheme(): ThemeMode {
    try {
      const storedTheme = localStorage.getItem(this.storageKey);
      return storedTheme === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  private applyTheme(theme: ThemeMode): void {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem(this.storageKey, theme);
  }
}
