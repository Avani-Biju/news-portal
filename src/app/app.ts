import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { Header } from "./components/header/header";
import { RouterOutlet } from '@angular/router';
import { Navbar } from "./components/navbar/navbar";
import { BreakingNews } from "./components/breaking-news/breaking-news";
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Navbar, BreakingNews],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly themeService = inject(ThemeService);

  readonly isDarkMode = this.themeService.isDarkMode;
  readonly showBackToTop = signal(false);
  readonly themeLabel = computed(() => this.isDarkMode() ? 'Light mode' : 'Dark mode');

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.showBackToTop.set(window.scrollY > 320);
  }
}
