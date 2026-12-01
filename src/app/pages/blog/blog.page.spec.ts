import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { POSTS } from '../../content/generated/posts.index';
import { BlogPage } from './blog.page';

describe('BlogPage', () => {
  async function setup(url: string) {
    jest.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'blog', component: BlogPage }], withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, BlogPage);
    harness.detectChanges();
    return { harness, page, el: harness.routeNativeElement as HTMLElement };
  }

  const titles = (el: HTMLElement) => [...el.querySelectorAll('.card h3')].map((h) => h.textContent!.trim());

  afterEach(() => jest.useRealTimers());

  it('lista todos os posts, do mais novo para o mais antigo', async () => {
    const { el } = await setup('/blog');
    expect(titles(el)).toEqual(POSTS.map((p) => p.title));
    expect(el.querySelector('.results-count')!.textContent).toContain(`${POSTS.length} posts`);
  });

  it('aplica o filtro que veio na URL', async () => {
    const { page, el, harness } = await setup('/blog?categoria=equipamentos&q=computador');
    harness.detectChanges();

    expect(page.form.getRawValue()).toEqual({ query: 'computador', category: 'equipamentos' });
    expect(titles(el)).toEqual(['Computador de mergulho: o que importa na escolha']);
  });

  it('clicar numa categoria filtra e atualiza a URL', async () => {
    const { el, harness } = await setup('/blog');
    const chip = [...el.querySelectorAll<HTMLButtonElement>('.chip')].find((b) =>
      b.textContent!.includes('Segurança'),
    )!;

    chip.click();
    harness.detectChanges();
    const tags = [...el.querySelectorAll('.card__tag')].map((t) => t.textContent!.trim());
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    expect(tags.length).toBeGreaterThan(0);
    expect(tags.every((t) => t === 'Segurança')).toBe(true);

    await jest.runAllTimersAsync();
    expect(TestBed.inject(Router).url).toBe('/blog?categoria=seguranca');
  });

  it('mostra o estado vazio e limpa os filtros', async () => {
    const { page, el, harness } = await setup('/blog?q=nada-com-isso');
    harness.detectChanges();
    expect(el.querySelector('.empty')).not.toBeNull();

    page.clear();
    harness.detectChanges();
    expect(titles(el)).toHaveLength(POSTS.length);
  });
});
