import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

export type RevealOrigin = 'bottom' | 'left' | 'right';

/**
 * Anima a entrada do elemento quando ele aparece na tela.
 *
 * O estado escondido vem do CSS (`.js [data-reveal]` em styles.scss), não de estilo inline:
 * o HTML pré-renderizado continua legível sem JavaScript, não há "pisca" na hidratação
 * e `prefers-reduced-motion` desliga tudo pelo próprio CSS.
 */
@Directive({
  selector: '[appReveal]',
  host: {
    '[attr.data-reveal]': 'origin()',
    '[style.--reveal-delay.ms]': 'delay()',
  },
})
export class ScrollRevealDirective {
  /** `appReveal` sozinho (atributo vazio) vale "bottom". */
  readonly origin = input<RevealOrigin, RevealOrigin | ''>('bottom', {
    alias: 'appReveal',
    transform: (value) => value || 'bottom',
  });
  readonly delay = input(0, { alias: 'revealDelay' });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        element.classList.add('is-revealed');
        return;
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            element.classList.add('is-revealed');
            observer.disconnect();
          }
        },
        { threshold: 0.15 },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
