import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { filter, Observable, tap } from 'rxjs';

import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';

import { AuthService } from '../../services/auth.service';
import { AuthState } from '../../model/auth.model';
import { RouteState } from '../../model/route.model';
import { LoginFormComponent } from '../components/login-form/login-form.component';

@Component({
  standalone: true,
  imports: [CardModule, LoginFormComponent, MessageModule, RouterLink],
  selector: 'advbk-login',
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  public readonly auth: AuthService = inject(AuthService);
  private readonly _router: Router = inject(Router);

  // Inputs
  // Actions

  // Sources
  private readonly _redirect$: Observable<AuthState> = toObservable(this.auth.state).pipe(
    filter(
      (state: AuthState): boolean => state.status === 'success' && state.session !== undefined,
    ),
    tap((): void => {
      this._router.navigateByUrl('/home');
    }),
    takeUntilDestroyed(),
  );

  // State
  protected readonly message: string | null =
    (this._router.currentNavigation()?.extras.info as Partial<RouteState> | undefined)?.message ??
    null;

  // Selectors
  // private readonly _onRedirect: Signal<string | null> = toSignal(this._redirect$, {
  //   initialValue: null,
  // });

  // Outputs

  constructor() {
    this._redirect$.subscribe();
  }
}
