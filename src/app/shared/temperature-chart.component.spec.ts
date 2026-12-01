import { TestBed } from '@angular/core/testing';
import { TemperatureChartComponent } from './temperature-chart.component';

describe('TemperatureChartComponent', () => {
  it('desenha 12 barras, destaca a boa época e descreve cada mês para leitor de tela', async () => {
    const fixture = TestBed.createComponent(TemperatureChartComponent);
    fixture.componentRef.setInput('temps', [18, 18, 19, 21, 22, 22, 21, 21, 20, 19, 18, 30]);
    fixture.componentRef.setInput('bestMonths', [4, 5]);
    fixture.componentRef.setInput('siteName', 'Arraial do Cabo');
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    const items = el.querySelectorAll('li');
    expect(items).toHaveLength(12);
    expect(el.querySelector('ol')!.getAttribute('aria-label')).toContain('Arraial do Cabo');
    expect(items[3].classList).toContain('chart__item--best');
    expect(items[3].querySelector('.visually-hidden')!.textContent).toBe('abril, 21 °C, boa época');
    expect(items[0].querySelector('.visually-hidden')!.textContent).toBe('janeiro, 18 °C');

    // 30 °C é o topo da escala; 18 °C fica a 25% dela.
    expect(items[11].querySelector<HTMLElement>('.chart__bar')!.style.height).toBe('100%');
    expect(items[0].querySelector<HTMLElement>('.chart__bar')!.style.height).toBe('25%');
  });
});
