import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RedirectCommand, RouterStateSnapshot, convertToParamMap, provideRouter } from '@angular/router';
import { Post } from '../../content/content.models';
import { postResolver } from './post.resolver';

describe('postResolver', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  const resolve = (slug: string) =>
    TestBed.runInInjectionContext(() =>
      postResolver(
        { paramMap: convertToParamMap({ slug }) } as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    ) as Promise<Post | RedirectCommand>;

  it('carrega metadados e corpo do post', async () => {
    const post = (await resolve('equalizacao-ouvido')) as Post;
    expect(post.meta.title).toContain('Equalização');
    expect(post.body.html).toContain('<h2 id="equalize-cedo-e-sempre">');
    expect(post.body.toc.map((t) => t.id)).toContain('quando-nao-mergulhar');
  });

  it('manda slug desconhecido para a página 404 sem mudar a URL', async () => {
    const result = await resolve('nao-existe');
    expect(result).toBeInstanceOf(RedirectCommand);
    const redirect = result as RedirectCommand;
    expect(redirect.redirectTo.toString()).toBe('/nao-encontrado');
    expect(redirect.navigationBehaviorOptions?.skipLocationChange).toBe(true);
  });
});
