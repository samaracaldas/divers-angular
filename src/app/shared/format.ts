import { MONTHS } from '../content/content.models';

const MONTH_NAMES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

/** "2026-03-12" -> "12 de março de 2026", sem depender do fuso horário de quem renderiza. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} de ${MONTH_NAMES[month - 1]} de ${year}`;
}

export function monthName(month: number): string {
  return MONTH_NAMES[month - 1];
}

/** [8, 9, 10, 11, 12, 1] -> "ago a jan"; meses soltos viram lista. */
export function formatMonths(months: readonly number[]): string {
  if (months.length === 12) return 'o ano todo';
  if (!months.length) return '';
  const isRun = months.every((m, i) => i === 0 || m === (months[i - 1] % 12) + 1);
  if (isRun && months.length > 2) {
    return `${MONTHS[months[0] - 1]} a ${MONTHS[months[months.length - 1] - 1]}`;
  }
  return months.map((m) => MONTHS[m - 1]).join(', ');
}

export function range([min, max]: readonly [number, number], unit: string): string {
  return min === max ? `${min} ${unit}` : `${min} a ${max} ${unit}`;
}
