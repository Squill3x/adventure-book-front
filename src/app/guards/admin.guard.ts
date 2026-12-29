import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { UserService } from '../services/user.service';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const user = inject(UserService);

  return user.me().pipe(
    map((user) => {
      return user?.authorities.filter((auth) => auth.toLowerCase() === 'admin').length > 0;
    }),
    catchError(() => {
      return of(router.parseUrl('/home'));
    }),
  );
};
