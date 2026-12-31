import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth: AuthService = inject(AuthService);
  const state = auth.state();
  const session = state.status === 'success' ? state.session : undefined;

  if (session) {
    req = req.clone({
      setHeaders: {
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
    });
  }
  return next(req);
};
