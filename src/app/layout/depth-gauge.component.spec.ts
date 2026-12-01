import { TestBed } from '@angular/core/testing';
import { DepthGaugeComponent, MAX_DEPTH, depthForScroll } from './depth-gauge.component';

describe('depthForScroll', () => {
  it('converte a fração rolada em metros, de 0 a 30', () => {
    expect(depthForScroll(0, 3000, 1000)).toBe(0);
    expect(depthForScroll(1000, 3000, 1000)).toBe(MAX_DEPTH / 2);
    expect(depthForScroll(2000, 3000, 1000)).toBe(MAX_DEPTH);
  });

  it('não passa dos limites (rolagem elástica) e aguenta página sem rolagem', () => {
    expect(depthForScroll(-50, 3000, 1000)).toBe(0);
    expect(depthForScroll(2500, 3000, 1000)).toBe(MAX_DEPTH);
    expect(depthForScroll(0, 800, 1000)).toBe(0);
  });
});

describe('DepthGaugeComponent', () => {
  it('é decorativo para leitores de tela e começa em 0 m', async () => {
    const fixture = TestBed.createComponent(DepthGaugeComponent);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.gauge')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.gauge__now')!.textContent!.trim()).toBe('0 m');
    expect([...el.querySelectorAll('.gauge__tick')].map((t) => t.textContent!.trim())).toEqual([
      '0 m', '5 m', '10 m', '18 m', '30 m',
    ]);
  });
});
