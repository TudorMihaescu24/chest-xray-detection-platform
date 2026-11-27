import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthorizationService } from '../services/authorization.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthorizationService);
  const router = inject(Router);

  return auth.verify().pipe(
    map((isAuthenticated) => {
      if (isAuthenticated) return true;
      return router.createUrlTree(['/login']);
    }),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};
