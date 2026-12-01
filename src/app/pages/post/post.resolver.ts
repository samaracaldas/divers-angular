import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { Post } from '../../content/content.models';
import { POST_LOADERS } from '../../content/generated/post-loaders';
import { POSTS } from '../../content/generated/posts.index';

/** Carrega o chunk do post antes de ativar a rota; slug desconhecido vai para a página 404. */
export const postResolver: ResolveFn<Post> = async (route) => {
  const slug = route.paramMap.get('slug') ?? '';
  const meta = POSTS.find((p) => p.slug === slug);
  const load = POST_LOADERS[slug];
  if (!meta || !load) {
    return new RedirectCommand(inject(Router).parseUrl('/nao-encontrado'), { skipLocationChange: true });
  }
  return { meta, body: await load() };
};
