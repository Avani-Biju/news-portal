export type NewsApiCategory =
  | 'world'
  | 'technology'
  | 'sport'
  | 'finance'
  | 'entertainment';

export type NewsRouteCategory =
  | 'world'
  | 'technology'
  | 'sports'
  | 'finance'
  | 'entertainment';

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  author: string;
  publishedAt: string;
  imageUrl: string;
  source: string;
  category: NewsApiCategory;
  routeCategory: NewsRouteCategory;
  displayCategory: string;
  readingTime: number;
}
