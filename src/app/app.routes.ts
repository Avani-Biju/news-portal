import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { CategoryPage } from './pages/category-page/category-page';
import { About } from './pages/about/about';
import { ArticleDetails } from './pages/article-details/article-details';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Home | The Daily Chronicle'
  },
  {
    path: 'world',
    component: CategoryPage,
    title: 'World | The Daily Chronicle',
    data: {
      category: 'world',
      heading: 'World',
      description: 'Global affairs, diplomacy, climate, and geopolitical developments from around the world.'
    }
  },
  {
    path: 'technology',
    component: CategoryPage,
    title: 'Technology | The Daily Chronicle',
    data: {
      category: 'technology',
      heading: 'Technology',
      description: 'AI, software, chips, cybersecurity, and the tools shaping the next digital decade.'
    }
  },
  {
    path: 'sports',
    component: CategoryPage,
    title: 'Sports | The Daily Chronicle',
    data: {
      category: 'sports',
      heading: 'Sports',
      description: 'Match reports, athlete stories, league developments, and the business of sport.'
    }
  },
  {
    path: 'finance',
    component: CategoryPage,
    title: 'Finance | The Daily Chronicle',
    data: {
      category: 'finance',
      heading: 'Finance',
      description: 'Markets, policy, industry, and the economic trends affecting households and businesses.'
    }
  },
  {
    path: 'entertainment',
    component: CategoryPage,
    title: 'Entertainment | The Daily Chronicle',
    data: {
      category: 'entertainment',
      heading: 'Entertainment',
      description: 'Cinema, music, streaming, celebrity culture, and the stories behind the spotlight.'
    }
  },
  {
    path: 'about',
    component: About,
    title: 'About | The Daily Chronicle'
  },
  {
    path: 'article/:category/:slug',
    component: ArticleDetails,
    title: 'Article | The Daily Chronicle'
  },
  {
    path: '**',
    component: NotFound,
    title: 'Page Not Found | The Daily Chronicle'
  }
];
