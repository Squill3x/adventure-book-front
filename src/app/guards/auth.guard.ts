import { inject } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';

export const authGuard: () => Observable<boolean | UrlTree> = () => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const user = inject(UserService);

  if (!auth.state().session) {
    return of(router.parseUrl('/login'));
  }

  return user.me().pipe(
    map((user) => {
      return !!user;
    }),
    catchError((error: Error) => {
      console.error('authGuard', error);
      return of(router.parseUrl('/login'));
    }),
  );
};
