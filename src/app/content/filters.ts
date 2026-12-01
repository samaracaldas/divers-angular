import {
  DIVE_LEVELS,
  DiveLevel,
  DiveSite,
  POST_CATEGORIES,
  PostCategory,
  PostMeta,
} from './content.models';

/** Minúsculas e sem acento, para a busca achar "seguranca" em "Segurança". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export interface PostFilter {
  query: string;
  category: PostCategory | null;
}

export function filterPosts(posts: readonly PostMeta[], filter: PostFilter): PostMeta[] {
  const terms = normalize(filter.query).split(/\s+/).filter(Boolean);
  return posts.filter((post) => {
    if (filter.category && post.category !== filter.category) return false;
    if (!terms.length) return true;
    const haystack = normalize(`${post.title} ${post.description}`);
    return terms.every((term) => haystack.includes(term));
  });
}

export interface SiteFilter {
  level: DiveLevel | null;
  /** Mês de 1 a 12: mostra só os pontos com boas condições nesse mês. */
  month: number | null;
  onlyFavorites: boolean;
}

export function filterSites(
  sites: readonly DiveSite[],
  filter: SiteFilter,
  favorites: ReadonlySet<string>,
): DiveSite[] {
  return sites.filter(
    (site) =>
      (!filter.level || site.level === filter.level) &&
      (!filter.month || site.bestMonths.includes(filter.month)) &&
      (!filter.onlyFavorites || favorites.has(site.id)),
  );
}

export function parseCategory(value: string | null): PostCategory | null {
  return POST_CATEGORIES.find((c) => c === value) ?? null;
}

export function parseLevel(value: string | null): DiveLevel | null {
  return DIVE_LEVELS.find((l) => l === value) ?? null;
}

export function parseMonth(value: string | null): number | null {
  const month = Number(value);
  return Number.isInteger(month) && month >= 1 && month <= 12 ? month : null;
}
