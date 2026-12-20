import { inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  HttpErrorResponse,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpStatusCode,
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { InterceptName, RouteState } from '../model/route.model';
import { AuthSession } from '../model/auth.model';

export const noAuthInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const auth: AuthService = inject(AuthService);
  const router: Router = inject(Router);
  const data: Partial<RouteState> = router.currentNavigation()?.extras?.info || {};
  const session: AuthSession | null = auth.state().session;

  if (data.disable?.includes(InterceptName.noAuthInterceptor)) {
    console.debug('noAuthInterceptor', 'disabled');
    return next(req);
  }

  return next(req).pipe(
    catchError((error: Error) => {
      if (
        session &&
        error instanceof HttpErrorResponse &&
        error.status === HttpStatusCode.Unauthorized
      ) {
        console.error('noAuthInterceptor', error);

        auth.logout$.next();
        router.navigate(['/login'], {
          info: {
            message: 'Your session has expired, please log in again.',
            returnUrl: window.location.pathname + window.location.search,
            disable: [InterceptName.noAuthInterceptor],
          },
        });
      }
      return throwError(() => error);
    }),
  );
};
