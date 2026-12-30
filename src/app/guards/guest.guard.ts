import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const session = auth.state().session;

  if (!session) {
    return true;
  }
  if (router.navigated) {
    return false;
  }
  console.log('Navigating to /home');
  return router.parseUrl('/home');
};
