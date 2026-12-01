import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DepthGaugeComponent } from './layout/depth-gauge.component';
import { FooterComponent } from './layout/footer.component';
import { NavComponent } from './layout/nav.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavComponent, FooterComponent, DepthGaugeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <app-nav />
    <app-depth-gauge />
    <main id="conteudo" tabindex="-1">
      <router-outlet />
    </main>
    <app-footer />
  `,
  styles: `
    :host { position: relative; display: block; }
    main:focus { outline: none; }
  `,
})
export class App {}
