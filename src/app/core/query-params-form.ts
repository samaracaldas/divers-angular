import { DestroyRef, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import { Observable, debounceTime, map } from 'rxjs';

/** O que o helper precisa de um FormGroup: o valor completo (getRawValue) e não o parcial. */
export interface FilterForm<T> {
  readonly valueChanges: Observable<unknown>;
  getRawValue(): T;
  setValue(value: T): void;
}

export interface QueryParamsBinding<T> {
  fromParams(params: ParamMap): T;
  toParams(value: T): Params;
  debounceMs?: number;
}

/**
 * Mantém um formulário de filtros e a query string em sincronia, nos dois sentidos:
 * um link com filtro abre já filtrado, e um link do menu (como "Equipamentos") atualiza o
 * formulário mesmo com o componente já na tela.
 *
 * Só começa depois do primeiro render: o HTML pré-renderizado não conhece a query string,
 * então a hidratação precisa ver primeiro a lista sem filtro, e só depois o filtro é aplicado.
 * Precisa ser chamado num contexto de injeção (construtor do componente).
 */
export function bindFormToQueryParams<T>(
  form: FilterForm<T>,
  binding: QueryParamsBinding<T>,
): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    route.queryParamMap.pipe(takeUntilDestroyed(destroyRef)).subscribe((params) => {
      const next = binding.fromParams(params);
      if (JSON.stringify(next) !== JSON.stringify(form.getRawValue())) form.setValue(next);
    });

    form.valueChanges
      .pipe(
        map(() => form.getRawValue()),
        debounceTime(binding.debounceMs ?? 0),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe((value) => {
        void router.navigate([], {
          relativeTo: route,
          queryParams: binding.toParams(value),
          replaceUrl: true,
        });
      });
  });
}
