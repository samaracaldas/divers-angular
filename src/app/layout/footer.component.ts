import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../shared/icon.component';
import { NewsletterFormComponent } from './newsletter-form.component';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, IconComponent, NewsletterFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="section__container footer__container">
        <div class="footer__col">
          <a routerLink="/" class="logo footer__logo">The <em>Dive</em></a>
          <p>Guia de mergulho recreativo no Brasil: técnica, equipamento e os melhores pontos.</p>
          <p class="footer__note">
            Conteúdo informativo. Não substitui um curso com instrutor certificado nem o briefing da operadora.
          </p>
        </div>
        <div class="footer__col">
          <h2 class="footer__heading">Explore</h2>
          <ul class="footer__links">
            <li><a routerLink="/blog">Todos os posts</a></li>
            <li><a routerLink="/blog" [queryParams]="{ categoria: 'iniciantes' }">Para iniciantes</a></li>
            <li><a routerLink="/blog" [queryParams]="{ categoria: 'seguranca' }">Segurança</a></li>
            <li><a routerLink="/pontos">Guia de pontos</a></li>
          </ul>
        </div>
        <div class="footer__col">
          <app-newsletter-form />
        </div>
      </div>
      <div class="footer__bar">
        <span>&copy; 2024–2026 Samara Caldas</span>
        <a href="https://github.com/samaracaldas/divers-angular" rel="noopener" target="_blank">
          <app-icon name="github" /> Código no GitHub<span class="visually-hidden"> (abre em nova aba)</span>
        </a>
      </div>
    </footer>
  `,
  styleUrl: './footer.component.scss',
})
export class FooterComponent {}
