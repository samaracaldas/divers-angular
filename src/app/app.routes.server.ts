import { RenderMode, ServerRoute } from '@angular/ssr';
import { DIVE_SITES } from './content/generated/dive-sites';
import { POSTS } from './content/generated/posts.index';

/**
 * Tudo que é conhecido no build vira HTML estático (outputMode: "static" no angular.json),
 * inclusive uma página por post e por ponto de mergulho. A Vercel só serve arquivos.
 */
export const serverRoutes: ServerRoute[] = [
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => POSTS.map((p) => ({ slug: p.slug })),
  },
  {
    path: 'pontos/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => DIVE_SITES.map((s) => ({ id: s.id })),
  },
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'blog', renderMode: RenderMode.Prerender },
  { path: 'pontos', renderMode: RenderMode.Prerender },
  { path: 'nao-encontrado', renderMode: RenderMode.Prerender },
  // Endereço desconhecido: a Vercel devolve a página 404 pré-renderizada (vercel.json).
  { path: '**', renderMode: RenderMode.Client },
];
