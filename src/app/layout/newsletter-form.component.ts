import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CATEGORY_LABELS, POST_CATEGORIES, PostCategory } from '../content/content.models';

export type Interest = PostCategory | 'tudo';

/**
 * Newsletter de demonstração: formulário reativo tipado, com validação e mensagens
 * acessíveis. Não há backend, então nada é enviado (e a mensagem de sucesso diz isso).
 */
@Component({
  selector: 'app-newsletter-form',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './newsletter-form.component.html',
  styleUrl: './newsletter-form.component.scss',
})
export class NewsletterFormComponent {
  protected readonly categories = POST_CATEGORIES;
  protected readonly labels = CATEGORY_LABELS;
  protected readonly sentTo = signal<string | null>(null);

  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(254)],
    }),
    interest: new FormControl<Interest>('tudo', { nonNullable: true }),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email } = this.form.getRawValue();
    this.sentTo.set(email);
    this.form.reset();
  }

  protected get emailError(): string | null {
    const control = this.form.controls.email;
    if (!control.touched || control.valid) return null;
    return control.hasError('required') ? 'Informe seu e-mail.' : 'Esse e-mail não parece válido.';
  }
}
