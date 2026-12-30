import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { filter, map, Observable, tap, withLatestFrom } from 'rxjs';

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
  private readonly _route: ActivatedRoute = inject(ActivatedRoute);

  // Inputs
  // Actions

  // Sources
  private readonly _redirect$: Observable<string> = toObservable(this.auth.state).pipe(
    filter((state: AuthState): boolean => state.session !== null),
    withLatestFrom(this._route.queryParamMap),
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    map(([_, params]: [AuthState, ParamMap]): string => {
      // console.log('Redirecting with state:', state, 'and params:', params);
      return params.get('returnUrl') ?? '/home';
    }),
    tap((url: string): void => {
      this._router.navigateByUrl(url);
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
