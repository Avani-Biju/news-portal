import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NewsArticle, NewsRouteCategory } from '../../models/news.model';
import { BookmarksService } from '../../services/bookmarks.service';
import { NewsService } from '../../services/news.service';

@Component({
  selector: 'app-article-details',
  imports: [RouterLink, DatePipe],
  templateUrl: './article-details.html',
  styleUrl: './article-details.css'
})
export class ArticleDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly newsService = inject(NewsService);
  private readonly bookmarksService = inject(BookmarksService);

  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly article = signal<NewsArticle | null>(null);
  readonly relatedArticles = signal<NewsArticle[]>([]);
  readonly contentParagraphs = computed(() =>
    (this.article()?.content ?? '')
      .split(/\n+/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
  );

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const category = params.get('category') as NewsRouteCategory | null;
      const slug = params.get('slug');

      if (!category || !slug) {
        this.errorMessage.set('The requested article could not be found.');
        this.loading.set(false);
        return;
      }

      this.loadArticle(category, slug);
    });
  }

  isBookmarked(): boolean {
    const article = this.article();
    return article ? this.bookmarksService.isBookmarked(article.id) : false;
  }

  toggleBookmark(): void {
    const article = this.article();

    if (article) {
      this.bookmarksService.toggleBookmark(article.id);
    }
  }

  retry(): void {
    const article = this.article();

    if (article) {
      this.loadArticle(article.routeCategory, article.slug);
      return;
    }

    const category = this.route.snapshot.paramMap.get('category') as NewsRouteCategory | null;
    const slug = this.route.snapshot.paramMap.get('slug');

    if (category && slug) {
      this.loadArticle(category, slug);
    }
  }

  shareLinks(): { facebook: string; twitter: string; linkedin: string; email: string } {
    const article = this.article();
    const currentUrl = window.location.href;
    const title = article?.title ?? 'Article';

    return {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(currentUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`,
      email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(currentUrl)}`
    };
  }

  private loadArticle(category: NewsRouteCategory, slug: string): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.newsService.getArticle(category, slug).subscribe({
      next: (article) => {
        if (!article) {
          this.loading.set(false);
          this.errorMessage.set('The requested article could not be found.');
          return;
        }

        this.article.set(article);

        this.newsService.getRelatedArticles(article).subscribe({
          next: (related) => {
            this.relatedArticles.set(related);
            this.loading.set(false);
          },
          error: () => {
            this.relatedArticles.set([]);
            this.loading.set(false);
          }
        });
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('We could not load this article right now. Please try again.');
      }
    });
  }
}
