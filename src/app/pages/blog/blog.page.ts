import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { CATEGORY_LABELS, POST_CATEGORIES, PostCategory } from '../../content/content.models';
import { filterPosts, parseCategory } from '../../content/filters';
import { POSTS } from '../../content/generated/posts.index';
import { bindFormToQueryParams } from '../../core/query-params-form';
import { SeoService } from '../../core/seo.service';
import { IconComponent } from '../../shared/icon.component';
import { PostCardComponent } from '../../shared/post-card.component';

@Component({
  selector: 'app-blog-page',
  imports: [ReactiveFormsModule, PostCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './blog.page.html',
  styleUrl: './blog.page.scss',
})
export class BlogPage {
  protected readonly categories = POST_CATEGORIES;
  protected readonly labels = CATEGORY_LABELS;

  readonly form = new FormGroup({
    query: new FormControl('', { nonNullable: true }),
    category: new FormControl<PostCategory | null>(null),
  });

  private readonly filter = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  readonly results = computed(() => filterPosts(POSTS, this.filter()));
  protected readonly total = POSTS.length;

  constructor() {
    inject(SeoService).set({
      title: 'Blog',
      description: 'Posts sobre mergulho recreativo: primeiros passos, equipamento, segurança e destinos no Brasil.',
      path: '/blog',
    });

    bindFormToQueryParams(this.form, {
      fromParams: (p) => ({ query: p.get('q') ?? '', category: parseCategory(p.get('categoria')) }),
      toParams: (v) => ({ q: v.query.trim() || null, categoria: v.category }),
      debounceMs: 250,
    });
  }

  selectCategory(category: PostCategory | null): void {
    this.form.controls.category.setValue(category);
  }

  clear(): void {
    this.form.setValue({ query: '', category: null });
  }
}
