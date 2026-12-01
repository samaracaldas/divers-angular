import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, Post } from '../../content/content.models';
import { POSTS } from '../../content/generated/posts.index';
import { SITE_NAME, SITE_URL, SeoService } from '../../core/seo.service';
import { formatDate } from '../../shared/format';
import { IconComponent } from '../../shared/icon.component';
import { PostCardComponent } from '../../shared/post-card.component';

@Component({
  selector: 'app-post-page',
  imports: [RouterLink, IconComponent, PostCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './post.page.html',
  styleUrl: './post.page.scss',
})
export class PostPage {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly seo = inject(SeoService);

  /** Vem do postResolver via withComponentInputBinding(). */
  readonly post = input.required<Post>();

  protected readonly meta = computed(() => this.post().meta);
  protected readonly category = computed(() => CATEGORY_LABELS[this.meta().category]);
  protected readonly date = computed(() => formatDate(this.meta().date));

  // O HTML vem do Markdown versionado neste repositório e é gerado no build
  // (scripts/build-content.mjs). Não há conteúdo de usuário, por isso dá para confiar nele
  // e manter os ids dos títulos, que o sanitizador do Angular removeria.
  protected readonly html = computed(() => this.sanitizer.bypassSecurityTrustHtml(this.post().body.html));

  protected readonly related = computed(() => {
    const { slug, category } = this.meta();
    const others = POSTS.filter((p) => p.slug !== slug);
    return [...others.filter((p) => p.category === category), ...others.filter((p) => p.category !== category)].slice(0, 2);
  });

  constructor() {
    effect(() => {
      const meta = this.meta();
      this.seo.set({
        title: meta.title,
        description: meta.description,
        path: `/blog/${meta.slug}`,
        type: 'article',
        image: `/assets/images/${meta.cover}.jpg`,
        jsonLd: {
          '@type': 'BlogPosting',
          headline: meta.title,
          description: meta.description,
          datePublished: meta.date,
          inLanguage: 'pt-BR',
          image: `${SITE_URL}/assets/images/${meta.cover}.jpg`,
          author: { '@type': 'Person', name: 'Samara Caldas' },
          publisher: { '@type': 'Organization', name: SITE_NAME },
          mainEntityOfPage: `${SITE_URL}/blog/${meta.slug}`,
        },
      });
    });
  }
}
