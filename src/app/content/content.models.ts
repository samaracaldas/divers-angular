export const POST_CATEGORIES = ['iniciantes', 'equipamentos', 'pontos', 'seguranca'] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<PostCategory, string> = {
  iniciantes: 'Iniciantes',
  equipamentos: 'Equipamentos',
  pontos: 'Pontos de mergulho',
  seguranca: 'Segurança',
};

export type CoverImage = 'about1' | 'about2' | 'about3' | 'hero';

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  /** Data ISO (AAAA-MM-DD). */
  date: string;
  category: PostCategory;
  cover: CoverImage;
  readingMinutes: number;
}

export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface PostBody {
  /** HTML gerado no build a partir do Markdown versionado no repositório. */
  html: string;
  toc: TocEntry[];
}

export interface Post {
  meta: PostMeta;
  body: PostBody;
}

export const DIVE_LEVELS = ['iniciante', 'intermediario', 'avancado'] as const;
export type DiveLevel = (typeof DIVE_LEVELS)[number];

export const LEVEL_LABELS: Record<DiveLevel, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export interface DiveSite {
  id: string;
  name: string;
  region: string;
  /** [latitude, longitude] */
  coords: readonly [number, number];
  level: DiveLevel;
  environment: 'mar' | 'agua-doce';
  /** Faixa em metros: [mínima, máxima]. */
  depth: readonly [number, number];
  visibility: readonly [number, number];
  /** Temperatura média da água (°C), de janeiro a dezembro. */
  waterTemp: readonly number[];
  /** Meses (1 a 12) com as melhores condições. */
  bestMonths: readonly number[];
  summary: string;
  highlights: readonly string[];
}

export const MONTHS = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez',
] as const;
