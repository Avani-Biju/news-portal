import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, shareReplay } from 'rxjs';
import { NewsApiCategory, NewsArticle, NewsRouteCategory } from '../models/news.model';

type OkSurfArticle = {
  link?: string;
  og?: string;
  source?: string;
  source_icon?: string;
  title?: string;
};

type OkSurfSectionResponse = Record<string, OkSurfArticle[]>;

@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'https://ok.surf/api/v1/cors';
  private readonly categoryCache = new Map<NewsApiCategory, Observable<NewsArticle[]>>();

  private readonly fallbackImages: Record<NewsApiCategory, string> = {
    world: 'https://placehold.co/1200x700/fafafa/640E0F?text=World',
    technology: 'https://placehold.co/1200x700/fafafa/640E0F?text=Technology',
    sport: 'https://placehold.co/1200x700/fafafa/640E0F?text=Sports',
    finance: 'https://placehold.co/1200x700/fafafa/640E0F?text=Business',
    entertainment: 'https://placehold.co/1200x700/fafafa/640E0F?text=Entertainment'
  };

  getAllNews(): Observable<NewsArticle[]> {
    const categories: NewsApiCategory[] = ['world', 'technology', 'sport', 'finance', 'entertainment'];

    return forkJoin(categories.map((category) => this.getNewsByCategory(category))).pipe(
      map((articlesByCategory) => this.interleaveArticles(articlesByCategory)),
      map((articles) => this.dedupeArticles(articles))
    );
  }

  getNewsByRouteCategory(routeCategory: NewsRouteCategory): Observable<NewsArticle[]> {
    return this.getNewsByCategory(this.toApiCategory(routeCategory));
  }

  getNewsByCategory(category: NewsApiCategory): Observable<NewsArticle[]> {
    const cached = this.categoryCache.get(category);

    if (cached) {
      return cached;
    }

    const request$ = this.http
      .post<OkSurfSectionResponse>(
        `${this.apiBase}/news-section`,
        { sections: [this.toOkSurfSection(category)] }
      )
      .pipe(
        map((response) => this.normalizeSectionResponse(response, category)),
        shareReplay(1)
      );

    this.categoryCache.set(category, request$);

    return request$;
  }

  getArticle(routeCategory: NewsRouteCategory, slug: string): Observable<NewsArticle | undefined> {
    return this.getNewsByRouteCategory(routeCategory).pipe(
      map((articles) => articles.find((article) => article.slug === slug))
    );
  }

  getRelatedArticles(article: NewsArticle, limit = 3): Observable<NewsArticle[]> {
    return this.getNewsByRouteCategory(article.routeCategory).pipe(
      map((articles) => articles.filter((item) => item.slug !== article.slug).slice(0, limit))
    );
  }

  private normalizeSectionResponse(response: OkSurfSectionResponse, category: NewsApiCategory): NewsArticle[] {
    const sectionName = this.toOkSurfSection(category);
    const sectionArticles = Array.isArray(response?.[sectionName]) ? response[sectionName] : [];

    return sectionArticles
      .map((item, index) => this.normalizeArticle(item, category, index))
      .filter((article): article is NewsArticle => !!article);
  }

  private normalizeArticle(item: OkSurfArticle, category: NewsApiCategory, index: number): NewsArticle | null {
    const title = item.title?.trim();

    if (!title) {
      return null;
    }

    const routeCategory = this.toRouteCategory(category);
    const displayCategory = this.toDisplayCategory(category);
    const source = item.source?.trim() || 'Google News';
    const link = item.link?.trim() || '';
    const publishedAt = this.estimatePublishedAt(index);
    const summary = this.buildSummary(title, source, displayCategory);
    const content = this.buildContent(title, summary, source, displayCategory);
    const slug = `${this.slugify(title)}-${index + 1}`;

    return {
      id: `${category}-${this.slugify(link || title)}-${index + 1}`,
      slug,
      title,
      summary,
      content,
      author: `${source} Desk`,
      publishedAt,
      imageUrl: item.og?.trim() || this.fallbackImages[category],
      source,
      category,
      routeCategory,
      displayCategory,
      readingTime: this.estimateReadingTime(content)
    };
  }

  private buildSummary(title: string, source: string, displayCategory: string): string {
    return `${source} is reporting this ${displayCategory.toLowerCase()} story: ${title}`;
  }

  private buildContent(title: string, summary: string, source: string, displayCategory: string): string {
    return [
      summary,
      `This article is part of the latest ${displayCategory.toLowerCase()} feed aggregated from Google News through the OKSURF API.`,
      `${source} is the listed publisher for this report. Open the original article to continue reading the full coverage and source-specific details.`,
      `Headline: ${title}`
    ].join('\n\n');
  }

  private estimatePublishedAt(index: number): string {
    const publishedAt = new Date();
    publishedAt.setMinutes(publishedAt.getMinutes() - index * 37);
    return publishedAt.toISOString();
  }

  private estimateReadingTime(content: string): number {
    const wordCount = content.split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.ceil(wordCount / 180));
  }

  private interleaveArticles(articleGroups: NewsArticle[][]): NewsArticle[] {
    const maxLength = Math.max(...articleGroups.map((group) => group.length), 0);
    const mixed: NewsArticle[] = [];

    for (let index = 0; index < maxLength; index += 1) {
      for (const group of articleGroups) {
        if (group[index]) {
          mixed.push(group[index]);
        }
      }
    }

    return mixed;
  }

  private dedupeArticles(articles: NewsArticle[]): NewsArticle[] {
    const seen = new Set<string>();

    return articles.filter((article) => {
      const key = `${article.title}|${article.source}`;

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
  }

  private toApiCategory(routeCategory: NewsRouteCategory): NewsApiCategory {
    if (routeCategory === 'sports') {
      return 'sport';
    }

    return routeCategory;
  }

  private toRouteCategory(category: NewsApiCategory): NewsRouteCategory {
    if (category === 'sport') {
      return 'sports';
    }

    return category;
  }

  private toDisplayCategory(category: NewsApiCategory): string {
    if (category === 'sport') {
      return 'Sports';
    }

    if (category === 'finance') {
      return 'Finance';
    }

    return category.charAt(0).toUpperCase() + category.slice(1);
  }

  private toOkSurfSection(category: NewsApiCategory): string {
    const mapping: Record<NewsApiCategory, string> = {
      world: 'World',
      technology: 'Technology',
      sport: 'Sports',
      finance: 'Business',
      entertainment: 'Entertainment'
    };

    return mapping[category];
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }
}
