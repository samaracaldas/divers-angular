import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FavoritesService } from '../core/favorites.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-favorite-button',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="fav"
      [class.fav--on]="active()"
      [attr.aria-pressed]="active()"
      [attr.aria-label]="(active() ? 'Remover dos favoritos: ' : 'Salvar nos favoritos: ') + siteName()"
      (click)="favorites.toggle(siteId())"
    >
      <app-icon [name]="active() ? 'heart-fill' : 'heart'" />
      @if (showLabel()) {
        <span>{{ active() ? 'Salvo' : 'Salvar' }}</span>
      }
    </button>
  `,
  styles: `
    .fav {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.45rem 0.7rem; border-radius: 999px;
      border: 1px solid var(--line); background: rgb(238 250 248 / 0.06);
      color: var(--text-light); font: inherit; font-size: 0.85rem; cursor: pointer;
      transition: color 0.2s, border-color 0.2s, background-color 0.2s;
    }
    .fav:hover { border-color: var(--glow); color: var(--foam); }
    .fav--on { color: var(--glow); border-color: var(--glow); }
  `,
})
export class FavoriteButtonComponent {
  protected readonly favorites = inject(FavoritesService);
  readonly siteId = input.required<string>();
  readonly siteName = input.required<string>();
  readonly showLabel = input(true);
  protected readonly active = computed(() => this.favorites.favorites().has(this.siteId()));
}
