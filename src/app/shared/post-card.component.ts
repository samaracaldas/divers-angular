import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, PostMeta } from '../content/content.models';
import { formatDate } from './format';

/**
 * Card de post só com texto: o site tem poucas fotos próprias, e repetir as mesmas
 * capas em todos os cards deixaria a listagem monótona. A foto aparece na página do post.
 */
@Component({
  selector: 'app-post-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let p = post();
    <article class="card">
      <p class="card__meta">
        <span class="card__tag">{{ category() }}</span>
        <span>{{ date() }} · {{ p.readingMinutes }} min</span>
      </p>
      <h3><a [routerLink]="['/blog', p.slug]" class="card__link">{{ p.title }}</a></h3>
      <p class="card__desc">{{ p.description }}</p>
    </article>
  `,
  styleUrl: './post-card.component.scss',
})
export class PostCardComponent {
  readonly post = input.required<PostMeta>();
  protected readonly category = computed(() => CATEGORY_LABELS[this.post().category]);
  protected readonly date = computed(() => formatDate(this.post().date));
}
