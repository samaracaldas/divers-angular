import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewsletterFormComponent } from './newsletter-form.component';

describe('NewsletterFormComponent', () => {
  let fixture: ComponentFixture<NewsletterFormComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(NewsletterFormComponent);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  const submit = async () => {
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  };

  const typeEmail = async (value: string) => {
    const input = el.querySelector<HTMLInputElement>('#nl-email')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  };

  it('o formulário é tipado: interesse começa em "tudo"', () => {
    const value: { email: string; interest: string } = fixture.componentInstance.form.getRawValue();
    expect(value).toEqual({ email: '', interest: 'tudo' });
  });

  it('não envia vazio e mostra o erro ligado ao campo', async () => {
    await submit();
    const input = el.querySelector('#nl-email')!;
    expect(el.querySelector('#nl-email-error')!.textContent).toContain('Informe seu e-mail');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('nl-email-error');
    expect(el.querySelector('[role="status"]')!.textContent!.trim()).toBe('');
  });

  it('valida o formato do e-mail', async () => {
    await typeEmail('mergulho@');
    expect(el.querySelector('#nl-email-error')!.textContent).toContain('não parece válido');
  });

  it('com e-mail válido, confirma e deixa claro que é demonstração', async () => {
    await typeEmail('ana@exemplo.com');
    await submit();
    const status = el.querySelector('[role="status"]')!.textContent!;
    expect(status).toContain('ana@exemplo.com');
    expect(status).toContain('demonstração');
    expect(fixture.componentInstance.form.getRawValue().email).toBe('');
  });
});
