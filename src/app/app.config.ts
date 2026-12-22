import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { providePrimeNG } from 'primeng/config';

import { routes } from './app.routes';
import { authInterceptor } from './intercept/auth.interceptor';
import { noAuthInterceptor } from './intercept/no-auth.interceptor';
import { apiUrlInterceptor } from './intercept/api.interceptor';
import { AdventureTheme } from './theme/preset';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, noAuthInterceptor, apiUrlInterceptor])),
    providePrimeNG({
      theme: {
        preset: AdventureTheme,
        options: {
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng',
          },
        },
      },
      ripple: true,
      license:
        'eyJpZCI6IjJmMTQyY2U2LWJjZGItNGRiYy04N2U1LWZjYzhmNGEyMjZjYiIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTc3NDcwMDYsImV4cCI6MTgyOTI4MzAwNn0.zK8sUxxF-WO17XBl4IU-8VjsEAT00Mx1Mlxc3rAbGnfhYaQec580znvU-q9wikPe4JctMaMi8PVZeLwwKk8vDQ',
    }),
  ],
};
