import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NewsArticle, NewsRouteCategory } from '../../models/news.model';
import { NewsService } from '../../services/news.service';

@Component({
  selector: 'app-category-page',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './category-page.html',
  styleUrl: './category-page.css'
})
export class CategoryPage {
  private readonly route = inject(ActivatedRoute);
  private readonly newsService = inject(NewsService);

  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly searchTerm = signal('');
  readonly visibleCount = signal(6);
  readonly category = signal<NewsRouteCategory>('world');
  readonly heading = signal('World');
  readonly description = signal('');
  readonly articles = signal<NewsArticle[]>([]);

  readonly filteredArticles = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    return this.articles().filter((article) => {
      const haystack = `${article.title} ${article.summary} ${article.author}`.toLowerCase();
      return !term || haystack.includes(term);
    });
  });

  readonly visibleArticles = computed(() => this.filteredArticles().slice(1, this.visibleCount() + 1));
  readonly featuredArticle = computed(() => this.filteredArticles()[0] ?? null);
  readonly hasMore = computed(() => this.filteredArticles().length > this.visibleCount() + 1);

  readonly categoryLinks: Array<{ label: string; route: NewsRouteCategory }> = [
    { label: 'World', route: 'world' },
    { label: 'Technology', route: 'technology' },
    { label: 'Sports', route: 'sports' },
    { label: 'Finance', route: 'finance' },
    { label: 'Entertainment', route: 'entertainment' },
  ];

  constructor() {
    this.route.data.subscribe((data) => {
      this.category.set(data['category'] as NewsRouteCategory);
      this.heading.set(data['heading'] as string);
      this.description.set(data['description'] as string);
      this.visibleCount.set(6);
      this.searchTerm.set('');
      this.loadCategoryNews();
    });
  }

  updateSearch(term: string): void {
    this.searchTerm.set(term);
    this.visibleCount.set(6);
  }

  loadMore(): void {
    this.visibleCount.update((count) => count + 6);
  }

  retry(): void {
    this.loadCategoryNews();
  }

  private loadCategoryNews(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.newsService.getNewsByRouteCategory(this.category()).subscribe({
      next: (articles) => {
        this.articles.set(articles);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('This section is temporarily unavailable. Please refresh and try again.');
      }
    });
  }
}
