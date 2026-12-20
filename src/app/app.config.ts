import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: Aura,
      },
      ripple: true,
      license:
        'eyJpZCI6IjJmMTQyY2U2LWJjZGItNGRiYy04N2U1LWZjYzhmNGEyMjZjYiIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTc3NDcwMDYsImV4cCI6MTgyOTI4MzAwNn0.zK8sUxxF-WO17XBl4IU-8VjsEAT00Mx1Mlxc3rAbGnfhYaQec580znvU-q9wikPe4JctMaMi8PVZeLwwKk8vDQ',
    }),
  ],
};
