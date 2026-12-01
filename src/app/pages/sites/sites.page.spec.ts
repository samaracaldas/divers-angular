import { Component, input, model } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DiveSite } from '../../content/content.models';
import { DIVE_SITES } from '../../content/generated/dive-sites';
import { FavoritesService } from '../../core/favorites.service';
import { DiveMapComponent } from '../../sites/dive-map.component';
import { SitesPage } from './sites.page';

/** O Leaflet não tem o que fazer no jsdom: o mapa vira um stub com a mesma API. */
@Component({ selector: 'app-dive-map', template: '' })
class DiveMapStub {
  readonly sites = input.required<readonly DiveSite[]>();
  readonly selectedId = model<string | null>(null);
}

describe('SitesPage', () => {
  async function setup(url = '/pontos') {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'pontos', component: SitesPage }], withComponentInputBinding())],
    });
    TestBed.overrideComponent(SitesPage, {
      remove: { imports: [DiveMapComponent] },
      add: { imports: [DiveMapStub] },
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, SitesPage);
    harness.detectChanges();
    return { harness, page, el: harness.routeNativeElement as HTMLElement };
  }

  const names = (el: HTMLElement) => [...el.querySelectorAll('.site__name')].map((n) => n.textContent!.trim());

  it('lista todos os pontos', async () => {
    const { el } = await setup();
    expect(names(el)).toEqual(DIVE_SITES.map((s) => s.name));
  });

  it('lê nível e mês da URL', async () => {
    const { page, harness } = await setup('/pontos?nivel=avancado&mes=10');
    harness.detectChanges();
    expect(page.form.getRawValue()).toEqual({ level: 'avancado', month: 10, onlyFavorites: false });
    expect(page.results().map((s) => s.id)).toEqual(['recife-naufragios']);
  });

  it('"Só meus favoritos" acompanha o FavoritesService', async () => {
    const { page, el, harness } = await setup('/pontos?favoritos=1');
    harness.detectChanges();
    expect(el.querySelector('.empty')!.textContent).toContain('Nenhum favorito');

    TestBed.inject(FavoritesService).toggle('abrolhos');
    harness.detectChanges();
    expect(page.results().map((s) => s.id)).toEqual(['abrolhos']);
  });

  it('o ponto selecionado é desmarcado quando o filtro o tira da lista', async () => {
    const { page, harness } = await setup();
    page.select('lagoa-misteriosa');
    expect(page.selectedId()).toBe('lagoa-misteriosa');

    page.form.controls.level.setValue('iniciante');
    harness.detectChanges();
    expect(page.selectedId()).toBeNull();
  });
});
