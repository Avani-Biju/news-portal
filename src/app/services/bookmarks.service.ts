import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class BookmarksService {
  private readonly storageKey = 'news-portal-bookmarks';
  readonly bookmarks = signal<string[]>(this.readStorage());

  isBookmarked(id: string): boolean {
    return this.bookmarks().includes(id);
  }

  toggleBookmark(id: string): void {
    const next = this.isBookmarked(id)
      ? this.bookmarks().filter((item) => item !== id)
      : [...this.bookmarks(), id];

    this.bookmarks.set(next);
    localStorage.setItem(this.storageKey, JSON.stringify(next));
  }

  private readStorage(): string[] {
    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? JSON.parse(saved) as string[] : [];
    } catch {
      return [];
    }
  }
}
