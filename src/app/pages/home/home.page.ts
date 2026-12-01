import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DIVE_SITES } from '../../content/generated/dive-sites';
import { POSTS } from '../../content/generated/posts.index';
import { SeoService } from '../../core/seo.service';
import { range } from '../../shared/format';
import { IconComponent } from '../../shared/icon.component';
import { PostCardComponent } from '../../shared/post-card.component';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
import { TemperatureChartComponent } from '../../shared/temperature-chart.component';

/** Ponto em destaque no gráfico da home: o que tem a maior variação de temperatura. */
const FEATURED_ID = 'arraial-do-cabo';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, IconComponent, PostCardComponent, ScrollRevealDirective, TemperatureChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  protected readonly latest = POSTS.slice(0, 3);
  protected readonly siteCount = DIVE_SITES.length;
  protected readonly featured = DIVE_SITES.find((s) => s.id === FEATURED_ID) ?? DIVE_SITES[0];
  protected readonly featuredRange = range(
    [Math.min(...this.featured.waterTemp), Math.max(...this.featured.waterTemp)],
    '°C',
  );

  constructor() {
    inject(SeoService).set({
      title: 'Guia de mergulho recreativo no Brasil',
      description:
        'Técnica, equipamento e os melhores pontos de mergulho do Brasil, com temperatura da água e visibilidade mês a mês.',
      path: '/',
      jsonLd: {
        '@type': 'WebSite',
        name: 'The Dive',
        url: 'https://divers-angular.vercel.app',
        inLanguage: 'pt-BR',
      },
    });
  }
}
