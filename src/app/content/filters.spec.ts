import { DiveSite, PostMeta } from './content.models';
import { filterPosts, filterSites, normalize, parseCategory, parseLevel, parseMonth } from './filters';

const post = (over: Partial<PostMeta>): PostMeta => ({
  slug: 'x',
  title: 'Título',
  description: 'Descrição',
  date: '2026-01-01',
  category: 'iniciantes',
  cover: 'about1',
  readingMinutes: 2,
  ...over,
});

const site = (over: Partial<DiveSite>): DiveSite => ({
  id: 'x',
  name: 'Ponto',
  region: 'RJ',
  coords: [0, 0],
  level: 'iniciante',
  environment: 'mar',
  depth: [5, 20],
  visibility: [5, 10],
  waterTemp: Array(12).fill(24),
  bestMonths: [1, 2],
  summary: '',
  highlights: [],
  ...over,
});

describe('normalize', () => {
  it('remove acentos, caixa e espaços nas pontas', () => {
    expect(normalize('  Segurança NA Água ')).toBe('seguranca na agua');
  });
});

describe('filterPosts', () => {
  const posts = [
    post({ slug: 'a', title: 'Equalização do ouvido', category: 'seguranca' }),
    post({ slug: 'b', title: 'Computador de mergulho', category: 'equipamentos' }),
    post({ slug: 'c', title: 'Máscara', description: 'Como escolher sua máscara', category: 'equipamentos' }),
  ];

  it('sem filtro devolve tudo', () => {
    expect(filterPosts(posts, { query: '', category: null })).toHaveLength(3);
  });

  it('filtra por categoria', () => {
    expect(filterPosts(posts, { query: '', category: 'equipamentos' }).map((p) => p.slug)).toEqual(['b', 'c']);
  });

  it('busca ignora acento e procura também na descrição', () => {
    expect(filterPosts(posts, { query: 'equalizacao', category: null }).map((p) => p.slug)).toEqual(['a']);
    expect(filterPosts(posts, { query: 'escolher', category: null }).map((p) => p.slug)).toEqual(['c']);
  });

  it('todos os termos precisam aparecer', () => {
    expect(filterPosts(posts, { query: 'computador ouvido', category: null })).toEqual([]);
  });

  it('combina busca e categoria', () => {
    expect(filterPosts(posts, { query: 'mascara', category: 'seguranca' })).toEqual([]);
  });
});

describe('filterSites', () => {
  const sites = [
    site({ id: 'noronha', level: 'iniciante', bestMonths: [8, 9, 10] }),
    site({ id: 'laje', level: 'intermediario', bestMonths: [1, 2, 3] }),
    site({ id: 'recife', level: 'avancado', bestMonths: [9, 10] }),
  ];
  const none = new Set<string>();

  it('filtra por nível', () => {
    expect(filterSites(sites, { level: 'avancado', month: null, onlyFavorites: false }, none).map((s) => s.id)).toEqual(['recife']);
  });

  it('filtra pelos pontos com boa época no mês', () => {
    expect(filterSites(sites, { level: null, month: 9, onlyFavorites: false }, none).map((s) => s.id)).toEqual(['noronha', 'recife']);
  });

  it('mostra só favoritos quando pedido', () => {
    const favs = new Set(['laje']);
    expect(filterSites(sites, { level: null, month: null, onlyFavorites: true }, favs).map((s) => s.id)).toEqual(['laje']);
    expect(filterSites(sites, { level: null, month: null, onlyFavorites: true }, none)).toEqual([]);
  });
});

describe('parsers da query string', () => {
  it('aceitam só valores conhecidos', () => {
    expect(parseCategory('equipamentos')).toBe('equipamentos');
    expect(parseCategory('<script>')).toBeNull();
    expect(parseCategory(null)).toBeNull();
    expect(parseLevel('avancado')).toBe('avancado');
    expect(parseLevel('expert')).toBeNull();
  });

  it('mês vai de 1 a 12', () => {
    expect(parseMonth('7')).toBe(7);
    expect(parseMonth('0')).toBeNull();
    expect(parseMonth('13')).toBeNull();
    expect(parseMonth('2.5')).toBeNull();
    expect(parseMonth(null)).toBeNull();
  });
});
