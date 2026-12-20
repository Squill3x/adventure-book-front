import { inject } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';

import { UserService } from '../services/user.service';

export const adminGuard: () => Observable<boolean | UrlTree> = () => {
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
