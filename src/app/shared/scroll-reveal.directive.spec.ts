import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ScrollRevealDirective } from './scroll-reveal.directive';

@Component({
  imports: [ScrollRevealDirective],
  template: `
    <p appReveal>padrão</p>
    <p appReveal="left" [revealDelay]="200">esquerda</p>
  `,
})
class HostComponent {}

describe('ScrollRevealDirective', () => {
  /** Um observer por elemento, na ordem do template. */
  let callbacks: IntersectionObserverCallback[];
  const observe = jest.fn();
  const disconnect = jest.fn();

  beforeEach(() => {
    callbacks = [];
    (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = jest.fn((cb) => {
      callbacks.push(cb);
      return { observe, disconnect };
    });
  });

  afterEach(() => {
    delete (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
    jest.clearAllMocks();
  });

  async function render() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('p')];
  }

  it('marca origem e atraso no HTML (o CSS cuida do estado inicial)', async () => {
    const [plain, left] = await render();
    expect(plain.dataset['reveal']).toBe('bottom');
    expect(left.dataset['reveal']).toBe('left');
    expect(left.style.getPropertyValue('--reveal-delay')).toBe('200ms');
  });

  it('revela quando o elemento entra na tela e para de observar', async () => {
    const [plain] = await render();
    expect(observe).toHaveBeenCalledWith(plain);
    expect(plain.classList).not.toContain('is-revealed');

    callbacks[0]([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    expect(plain.classList).toContain('is-revealed');
    expect(disconnect).toHaveBeenCalled();
  });

  it('sem IntersectionObserver, mostra tudo de uma vez', async () => {
    delete (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
    const [plain, left] = await render();
    expect(plain.classList).toContain('is-revealed');
    expect(left.classList).toContain('is-revealed');
  });
});
