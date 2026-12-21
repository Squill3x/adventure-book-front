import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./modules/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./modules/components/register-form/register-form.component').then(
        (m) => m.RegisterFormComponent,
      ),
  },
  {
    path: 'home',
    loadComponent: () => import('./modules/home/home.component').then((m) => m.HomeComponent),
    canActivate: [authGuard],
  },
  {
    path: 'play/:id',
    loadComponent: () => import('./modules/play/play.component').then((m) => m.PlayComponent),
    canActivate: [authGuard],
  },
  {
    path: '**',
    pathMatch: 'full',
    redirectTo: '/login',
  },
];
