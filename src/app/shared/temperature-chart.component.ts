import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MONTHS } from '../content/content.models';
import { monthName } from './format';

/** Escala fixa para comparar pontos diferentes: 14 °C a 30 °C. */
const SCALE_MIN = 14;
const SCALE_MAX = 30;

interface Bar {
  label: string;
  fullLabel: string;
  temp: number;
  height: number;
  best: boolean;
}

/**
 * Temperatura média da água mês a mês. É uma lista de verdade (não um canvas),
 * então o leitor de tela lê "janeiro, 27 °C, boa época" item por item.
 */
@Component({
  selector: 'app-temperature-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="chart" [attr.aria-label]="'Temperatura média da água por mês em ' + siteName()">
      @for (bar of bars(); track bar.label) {
        <li class="chart__item" [class.chart__item--best]="bar.best">
          <span class="chart__value">{{ bar.temp }}°</span>
          <span class="chart__bar" [style.height.%]="bar.height" aria-hidden="true"></span>
          <span class="chart__month" aria-hidden="true">{{ bar.label }}</span>
          <span class="visually-hidden">{{ bar.fullLabel }}, {{ bar.temp }} °C{{ bar.best ? ', boa época' : '' }}</span>
        </li>
      }
    </ol>
  `,
  styles: `
    .chart {
      list-style: none; display: grid; grid-template-columns: repeat(12, 1fr);
      gap: 0.35rem; height: 11rem; align-items: end;
    }
    .chart__item {
      height: 100%; display: flex; flex-direction: column; justify-content: flex-end;
      align-items: center; gap: 0.3rem; font-size: 0.75rem; color: var(--mist);
    }
    .chart__bar {
      width: 100%; max-width: 2rem; border-radius: 3px 3px 0 0;
      background: rgb(169 200 210 / 0.22);
    }
    .chart__item--best .chart__bar { background: linear-gradient(180deg, var(--glow), #3d8fae); }
    .chart__item--best .chart__month { color: var(--glow); font-weight: 700; }
    .chart__value { font-variant-numeric: tabular-nums; }
  `,
})
export class TemperatureChartComponent {
  readonly temps = input.required<readonly number[]>();
  readonly bestMonths = input<readonly number[]>([]);
  readonly siteName = input('');

  protected readonly bars = computed<Bar[]>(() =>
    this.temps().map((temp, i) => ({
      label: MONTHS[i],
      fullLabel: monthName(i + 1),
      temp,
      height: Math.max(8, ((temp - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100),
      best: this.bestMonths().includes(i + 1),
    })),
  );
}
