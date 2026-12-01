import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FavoritesService } from '../core/favorites.service';
import { NavComponent } from './nav.component';

describe('NavComponent', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    const fixture = TestBed.createComponent(NavComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const toggle = el.querySelector<HTMLButtonElement>('.nav__toggle')!;
    const links = el.querySelector('#nav-links')!;
    return { fixture, el, toggle, links };
  }

  it('abre e fecha o menu, com aria-expanded e rótulo coerentes', async () => {
    const { fixture, toggle, links } = await setup();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Fechar menu');
    expect(links.classList).toContain('nav__links--open');
  });

  it('fecha com Esc, com clique fora e ao navegar', async () => {
    const { fixture, toggle } = await setup();
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    toggle.click();
    await fixture.whenStable();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(isOpen()).toBe(false);

    toggle.click();
    await fixture.whenStable();
    document.body.click();
    await fixture.whenStable();
    expect(isOpen()).toBe(false);

    toggle.click();
    await fixture.whenStable();
    await TestBed.inject(Router).navigateByUrl('/blog');
    await fixture.whenStable();
    expect(isOpen()).toBe(false);
  });

  it('o link de favoritos mostra a contagem quando há favoritos', async () => {
    const { fixture, el } = await setup();
    expect(el.querySelector('.nav__badge')).toBeNull();

    const favorites = TestBed.inject(FavoritesService);
    favorites.toggle('abrolhos');
    favorites.toggle('ilhabela');
    await fixture.whenStable();
    expect(el.querySelector('.nav__badge')!.textContent!.replace(/\s+/g, ' ').trim()).toBe('2 salvos');
    expect(el.querySelector('.nav__favs')!.getAttribute('href')).toBe('/pontos?favoritos=1');
  });
});
