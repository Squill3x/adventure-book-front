import { Location } from '@angular/common';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  const location = inject(Location);
  const auth = inject(AuthService);
  const state = auth.state();
  const session = state.status === 'success' ? state.session : undefined;

  if (!session) {
    return true;
  }
  if (router.navigated) {
    location.back();
    return false;
  }
  return router.parseUrl('/home');
};
