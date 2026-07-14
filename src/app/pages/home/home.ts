import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NewsArticle, NewsRouteCategory } from '../../models/news.model';
import { NewsService } from '../../services/news.service';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly newsService = inject(NewsService);

  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly articles = signal<NewsArticle[]>([]);
  readonly searchTerm = signal('');
  readonly selectedCategory = signal<'all' | NewsRouteCategory>('all');

  readonly categories: Array<{ label: string; value: 'all' | NewsRouteCategory }> = [
    { label: 'All', value: 'all' },
    { label: 'World', value: 'world' },
    { label: 'Technology', value: 'technology' },
    { label: 'Sports', value: 'sports' },
    { label: 'Finance', value: 'finance' },
    { label: 'Entertainment', value: 'entertainment' },
  ];

  readonly filteredArticles = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();

    return this.articles().filter((article) => {
      const matchesCategory = category === 'all' || article.routeCategory === category;
      const haystack = `${article.title} ${article.summary} ${article.displayCategory} ${article.source}`.toLowerCase();
      const matchesSearch = !term || haystack.includes(term);

      return matchesCategory && matchesSearch;
    });
  });

  readonly featuredArticle = computed(() => this.filteredArticles()[0] ?? null);
  readonly latestHeadlines = computed(() => this.getSlice(1, 8));
  readonly trendingNews = computed(() => this.getSlice(9, 4));
  readonly editorsPicks = computed(() => this.getSlice(13, 4));
  readonly mostViewed = computed(() => this.getSlice(17, 4));

  readonly categorySections = computed(() => {
    const selectedCategory = this.selectedCategory();
    const sectionOrder: NewsRouteCategory[] = ['world', 'technology', 'sports', 'finance', 'entertainment'];

    return sectionOrder
      .filter((category) => selectedCategory === 'all' || selectedCategory === category)
      .map((category) => ({
        title: this.getCategoryLabel(category),
        articles: this.filteredArticles()
          .filter((article) => article.routeCategory === category)
          .slice(0, 4)
      }))
      .filter((section) => section.articles.length > 0);
  });

  constructor() {
    this.loadNews();
  }

  updateSearch(term: string): void {
    this.searchTerm.set(term);
  }

  selectCategory(category: 'all' | NewsRouteCategory): void {
    this.selectedCategory.set(category);
  }

  retry(): void {
    this.loadNews();
  }

  private loadNews(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.newsService.getAllNews().subscribe({
      next: (articles) => {
        this.articles.set(articles);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('We could not load the latest stories right now. Please try again.');
      }
    });
  }

  private getSlice(start: number, count: number): NewsArticle[] {
    const articles = this.filteredArticles();
    const sliced = articles.slice(start, start + count);

    if (sliced.length === count || articles.length <= count) {
      return sliced;
    }

    const seen = new Set(sliced.map((article) => article.id));
    const fallback = articles.filter((article, index) => index !== 0 && !seen.has(article.id));

    return fallback.slice(0, count);
  }

  private getCategoryLabel(category: NewsRouteCategory): string {
    if (category === 'sports') {
      return 'Sports';
    }

    return category.charAt(0).toUpperCase() + category.slice(1);
  }
}
