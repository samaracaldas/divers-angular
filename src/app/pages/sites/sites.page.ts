import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { DIVE_LEVELS, DiveLevel, LEVEL_LABELS } from '../../content/content.models';
import { filterSites, parseLevel, parseMonth } from '../../content/filters';
import { DIVE_SITES } from '../../content/generated/dive-sites';
import { FavoritesService } from '../../core/favorites.service';
import { bindFormToQueryParams } from '../../core/query-params-form';
import { SeoService } from '../../core/seo.service';
import { FavoriteButtonComponent } from '../../shared/favorite-button.component';
import { formatMonths, monthName, range } from '../../shared/format';
import { IconComponent } from '../../shared/icon.component';
import { DiveMapComponent } from '../../sites/dive-map.component';

@Component({
  selector: 'app-sites-page',
  imports: [ReactiveFormsModule, RouterLink, DiveMapComponent, FavoriteButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sites.page.html',
  styleUrl: './sites.page.scss',
})
export class SitesPage {
  private readonly favorites = inject(FavoritesService);

  protected readonly levels = DIVE_LEVELS;
  protected readonly levelLabels = LEVEL_LABELS;
  protected readonly months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: monthName(i + 1) }));
  protected readonly format = { months: formatMonths, range };

  readonly form = new FormGroup({
    level: new FormControl<DiveLevel | null>(null),
    month: new FormControl<number | null>(null),
    onlyFavorites: new FormControl(false, { nonNullable: true }),
  });

  private readonly filter = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  readonly results = computed(() => filterSites(DIVE_SITES, this.filter(), this.favorites.favorites()));

  /** Ponto em destaque no mapa. Volta a null se o filtro tirar o ponto da lista. */
  readonly selectedId = linkedSignal<readonly { id: string }[], string | null>({
    source: this.results,
    computation: (sites, previous) =>
      previous?.value && sites.some((s) => s.id === previous.value) ? previous.value : null,
  });
  protected readonly selected = computed(() => this.results().find((s) => s.id === this.selectedId()) ?? null);

  constructor() {
    inject(SeoService).set({
      title: 'Guia de pontos de mergulho',
      description:
        'Pontos de mergulho do Brasil no mapa, com profundidade, visibilidade, nível exigido e temperatura da água mês a mês.',
      path: '/pontos',
    });

    bindFormToQueryParams(this.form, {
      fromParams: (p) => ({
        level: parseLevel(p.get('nivel')),
        month: parseMonth(p.get('mes')),
        onlyFavorites: p.get('favoritos') === '1',
      }),
      toParams: (v) => ({ nivel: v.level, mes: v.month, favoritos: v.onlyFavorites ? 1 : null }),
    });
  }

  select(id: string): void {
    this.selectedId.set(id);
  }

  clear(): void {
    this.form.setValue({ level: null, month: null, onlyFavorites: false });
  }
}
