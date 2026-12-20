import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth: AuthService = inject(AuthService);
  const session = auth.state().session;

  if (session !== null) {
    req = req.clone({
      setHeaders: {
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
    });
  }
  return next(req);
};
