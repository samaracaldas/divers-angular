import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page section__container">
      <p class="section__subheader">ERRO 404</p>
      <h1 class="section__header">Essa página afundou</h1>
      <p class="page__lead">O endereço não existe ou mudou de lugar.</p>
      <p class="links">
        <a routerLink="/">Início</a>
        <a routerLink="/blog">Blog</a>
        <a routerLink="/pontos">Guia de pontos</a>
      </p>
    </div>
  `,
  styles: `
    .page { min-height: 70vh; }
    .links { display: flex; gap: 1.5rem; margin-top: 2rem; }
    .links a { color: var(--glow); }
  `,
})
export class NotFoundPage {
  constructor() {
    inject(SeoService).set({
      title: 'Página não encontrada',
      description: 'O endereço não existe ou mudou de lugar.',
      path: '/nao-encontrado',
    });
  }
}
