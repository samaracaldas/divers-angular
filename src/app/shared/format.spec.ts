import { formatDate, formatMonths, range } from './format';

describe('format', () => {
  it('formatDate não depende de fuso horário', () => {
    expect(formatDate('2026-03-01')).toBe('1 de março de 2026');
    expect(formatDate('2026-12-31')).toBe('31 de dezembro de 2026');
  });

  it('formatMonths junta sequências, inclusive virando o ano', () => {
    expect(formatMonths([8, 9, 10, 11, 12, 1])).toBe('ago a jan');
    expect(formatMonths([4, 5, 6])).toBe('abr a jun');
  });

  it('formatMonths lista meses soltos e reconhece o ano todo', () => {
    expect(formatMonths([1, 7])).toBe('jan, jul');
    expect(formatMonths([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe('o ano todo');
  });

  it('range', () => {
    expect(range([5, 30], 'm')).toBe('5 a 30 m');
    expect(range([24, 24], '°C')).toBe('24 °C');
  });
});
