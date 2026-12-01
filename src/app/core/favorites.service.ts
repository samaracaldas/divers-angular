import {
  DOCUMENT,
  Injectable,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const FAVORITES_STORAGE_KEY = 'the-dive:favoritos';

/**
 * Pontos de mergulho favoritos, guardados no localStorage.
 *
 * O estado só é lido do storage depois do primeiro render: assim o HTML pré-renderizado
 * (sempre sem favoritos) e a primeira renderização no navegador são iguais e a hidratação
 * não reclama. Outras abas ficam em sincronia pelo evento "storage".
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly ids = signal<ReadonlySet<string>>(new Set());
  private readonly loaded = signal(false);

  readonly favorites = this.ids.asReadonly();
  readonly count = computed(() => this.ids().size);

  constructor() {
    if (!this.isBrowser) return;

    afterNextRender(() => {
      this.ids.set(this.read());
      this.loaded.set(true);
      this.window?.addEventListener('storage', (event) => {
        if (event.key === FAVORITES_STORAGE_KEY) this.ids.set(this.read());
      });
    });

    effect(() => {
      const ids = this.ids();
      if (this.loaded()) this.write(ids);
    });
  }

  has(id: string): boolean {
    return this.ids().has(id);
  }

  toggle(id: string): void {
    this.ids.update((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  private read(): ReadonlySet<string> {
    try {
      const raw = this.window?.localStorage.getItem(FAVORITES_STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : []);
    } catch {
      return new Set();
    }
  }

  private write(ids: ReadonlySet<string>): void {
    try {
      this.window?.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...ids]));
    } catch {
      // Storage cheio ou bloqueado (aba anônima do Safari): os favoritos ficam só na sessão.
    }
  }
}
