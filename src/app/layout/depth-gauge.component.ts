import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';

/** Profundidade representada pelo fim da página: o limite do mergulho recreativo. */
export const MAX_DEPTH = 30;
const TICKS = [0, 5, 10, 18, 30];

/** Fração rolada da página (0 a 1) convertida em metros. */
export function depthForScroll(scrollY: number, scrollHeight: number, viewport: number): number {
  const range = scrollHeight - viewport;
  if (range <= 0) return 0;
  return Math.min(1, Math.max(0, scrollY / range)) * MAX_DEPTH;
}

/**
 * Profundímetro decorativo na lateral: a rolagem da página vira profundidade, de 0 a 30 m.
 * Fica escondido para leitores de tela (a informação não é conteúdo) e em telas estreitas.
 * No prerender ele marca 0 m; o valor real só é calculado no navegador, depois do primeiro render.
 */
@Component({
  selector: 'app-depth-gauge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="gauge" aria-hidden="true">
      @for (t of ticks; track t) {
        <span class="gauge__tick" [class.gauge__tick--passed]="depth() >= t" [style.top.%]="(t / max) * 100">{{ t }} m</span>
      }
      <span class="gauge__now" [style.top.%]="(depth() / max) * 100">{{ rounded() }} m</span>
    </div>
  `,
  styleUrl: './depth-gauge.component.scss',
})
export class DepthGaugeComponent {
  protected readonly ticks = TICKS;
  protected readonly max = MAX_DEPTH;
  protected readonly depth = signal(0);
  protected readonly rounded = computed(() => Math.round(this.depth()));

  constructor() {
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win) return;
      let frame = 0;
      const update = () => {
        frame = 0;
        this.depth.set(depthForScroll(win.scrollY, doc.documentElement.scrollHeight, win.innerHeight));
      };
      const schedule = () => {
        if (!frame) frame = win.requestAnimationFrame(update);
      };
      win.addEventListener('scroll', schedule, { passive: true });
      win.addEventListener('resize', schedule, { passive: true });
      update();
      destroyRef.onDestroy(() => {
        win.removeEventListener('scroll', schedule);
        win.removeEventListener('resize', schedule);
        if (frame) win.cancelAnimationFrame(frame);
      });
    });
  }
}
