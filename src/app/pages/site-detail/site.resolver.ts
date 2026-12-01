import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { DiveSite } from '../../content/content.models';
import { DIVE_SITES } from '../../content/generated/dive-sites';

export const siteResolver: ResolveFn<DiveSite> = (route) => {
  const site = DIVE_SITES.find((s) => s.id === route.paramMap.get('id'));
  return site ?? new RedirectCommand(inject(Router).parseUrl('/nao-encontrado'), { skipLocationChange: true });
};
