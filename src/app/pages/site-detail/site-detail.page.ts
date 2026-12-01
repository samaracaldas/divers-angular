import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DiveSite, LEVEL_LABELS } from '../../content/content.models';
import { POSTS } from '../../content/generated/posts.index';
import { normalize } from '../../content/filters';
import { SeoService } from '../../core/seo.service';
import { FavoriteButtonComponent } from '../../shared/favorite-button.component';
import { formatMonths, range } from '../../shared/format';
import { IconComponent } from '../../shared/icon.component';
import { TemperatureChartComponent } from '../../shared/temperature-chart.component';

@Component({
  selector: 'app-site-detail-page',
  imports: [RouterLink, FavoriteButtonComponent, IconComponent, TemperatureChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-detail.page.html',
  styleUrl: './site-detail.page.scss',
})
export class SiteDetailPage {
  private readonly seo = inject(SeoService);

  /** Vem do siteResolver via withComponentInputBinding(). */
  readonly site = input.required<DiveSite>();

  protected readonly level = computed(() => LEVEL_LABELS[this.site().level]);
  protected readonly facts = computed(() => {
    const s = this.site();
    const temps = s.waterTemp;
    return [
      { icon: 'depth', label: 'Profundidade', value: range(s.depth, 'm') },
      { icon: 'eye', label: 'Visibilidade', value: range(s.visibility, 'm') },
      { icon: 'temp', label: 'Água', value: range([Math.min(...temps), Math.max(...temps)], '°C') },
      { icon: 'calendar', label: 'Boa época', value: formatMonths(s.bestMonths) },
      { icon: 'drop', label: 'Ambiente', value: s.environment === 'mar' ? 'Mar' : 'Água doce' },
    ] as const;
  });

  /** Posts que citam o ponto pelo nome. */
  protected readonly posts = computed(() => {
    const name = normalize(this.site().name);
    return POSTS.filter((p) => normalize(`${p.title} ${p.description}`).includes(name));
  });

  constructor() {
    effect(() => {
      const s = this.site();
      this.seo.set({
        title: `Mergulho em ${s.name}`,
        description: `${s.summary} Profundidade de ${range(s.depth, 'm')}, nível ${LEVEL_LABELS[s.level].toLowerCase()}.`,
        path: `/pontos/${s.id}`,
        jsonLd: {
          '@type': 'TouristAttraction',
          name: s.name,
          description: s.summary,
          geo: { '@type': 'GeoCoordinates', latitude: s.coords[0], longitude: s.coords[1] },
          address: { '@type': 'PostalAddress', addressRegion: s.region, addressCountry: 'BR' },
        },
      });
    });
  }
}
