import { Routes } from '@angular/router';
import { postResolver } from './pages/post/post.resolver';
import { siteResolver } from './pages/site-detail/site.resolver';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage) },
  { path: 'blog', loadComponent: () => import('./pages/blog/blog.page').then((m) => m.BlogPage) },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./pages/post/post.page').then((m) => m.PostPage),
    resolve: { post: postResolver },
  },
  { path: 'pontos', loadComponent: () => import('./pages/sites/sites.page').then((m) => m.SitesPage) },
  {
    path: 'pontos/:id',
    loadComponent: () => import('./pages/site-detail/site-detail.page').then((m) => m.SiteDetailPage),
    resolve: { site: siteResolver },
  },
  {
    path: 'nao-encontrado',
    loadComponent: () => import('./pages/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
