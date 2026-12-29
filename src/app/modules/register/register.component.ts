import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import {
  catchError,
  concat,
  defer,
  exhaustMap,
  filter,
  map,
  Observable,
  of,
  startWith,
  Subject,
  switchMap,
  take,
  tap,
} from 'rxjs';

import { AuthState } from '../../model/auth.model';
import { CreateUser } from '../../model/user.model';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { RegisterFormComponent } from '../components/register-form/register-form.component';
import { FeatureState } from '../../model/state.model';

export interface FieldError {
  field: string;
  message: string;
}

export interface RegistrationState extends FeatureState {
  accountCreated: boolean;
  fieldErrors: FieldError[];
}

const CREATE_ERROR = 'We could not create your account. Please try again.';
const SIGN_IN_ERROR = 'Your account was created, but sign-in failed. Please sign in.';
const CONNECT_ERROR = 'We could not reach the server. Check your connection and try again.';

function registrationError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return CONNECT_ERROR;
    }

    const body: unknown = error.error;
    if (body && typeof body === 'object') {
      if ('detail' in body && typeof body.detail === 'string' && body.detail.trim()) {
        return body.detail;
      }
      if ('title' in body && typeof body.title === 'string' && body.title.trim()) {
        return body.title;
      }
    }
  }
  return CREATE_ERROR;
}

function fieldErrors(error: unknown): FieldError[] {
  if (!(error instanceof HttpErrorResponse)) {
    return [];
  }

  const body: unknown = error.error;
  if (!body || typeof body !== 'object' || !('errors' in body) || !Array.isArray(body.errors)) {
    return [];
  }

  return body.errors.filter(
    (item: unknown): item is FieldError =>
      item !== null &&
      typeof item === 'object' &&
      'field' in item &&
      typeof item.field === 'string' &&
      'message' in item &&
      typeof item.message === 'string' &&
      item.message.trim().length > 0,
  );
}

@Component({
  standalone: true,
  selector: 'advbk-register',
  imports: [RouterLink, RegisterFormComponent],
  templateUrl: './register.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly _router: Router = inject(Router);
  private readonly _auth: AuthService = inject(AuthService);
  private readonly _user: UserService = inject(UserService);

  private readonly InitialRegistration: RegistrationState = {
    status: 'success',
    accountCreated: false,
    error: null,
    fieldErrors: [],
  };

  // Inputs

  // Actions
  protected readonly register$: Subject<CreateUser> = new Subject<CreateUser>();

  // Sources
  private readonly _authState$: Observable<AuthState> = toObservable(this._auth.state);

  private readonly _registration$: Observable<RegistrationState> = this.register$.pipe(
    exhaustMap((credentials: CreateUser): Observable<RegistrationState> =>
      this._user.create(credentials).pipe(
        switchMap((): Observable<RegistrationState> =>
          concat(
            of<RegistrationState>({
              status: 'loading',
              accountCreated: false,
              error: null,
              fieldErrors: [],
            }),
            defer((): Observable<RegistrationState> => {
              this._auth.login$.next(credentials);
              return this._authState$.pipe(
                filter(
                  (state: AuthState): boolean =>
                    state === this._auth.state() && state.status !== 'loading',
                ),
                take(1),
                map((state: AuthState): RegistrationState =>
                  state.session
                    ? {
                        status: 'success',
                        accountCreated: true,
                        error: null,
                        fieldErrors: [],
                      }
                    : {
                        status: 'error',
                        accountCreated: true,
                        error: SIGN_IN_ERROR,
                        fieldErrors: [],
                      },
                ),
              );
            }),
          ),
        ),
        catchError((error: unknown): Observable<RegistrationState> => {
          const errors = fieldErrors(error);
          const otherErrors = errors
            .filter((entry: FieldError): boolean => !['username', 'password'].includes(entry.field))
            .map((entry: FieldError): string => `${entry.field}: ${entry.message}`);
          return of({
            status: 'error',
            accountCreated: false,
            error: [registrationError(error), ...otherErrors].join(' '),
            fieldErrors: errors.filter((entry: FieldError): boolean =>
              ['username', 'password'].includes(entry.field),
            ),
          });
        }),
        startWith<RegistrationState>({
          status: 'loading',
          accountCreated: false,
          error: null,
          fieldErrors: [],
        }),
      ),
    ),
    tap((state: RegistrationState): void => {
      if (state.status === 'success') {
        void this._router.navigateByUrl('/home');
      }
    }),
    startWith(this.InitialRegistration),
  );

  // State
  protected readonly registration: Signal<RegistrationState> = toSignal(this._registration$, {
    initialValue: this.InitialRegistration,
  });

  // Selectors

  // Outputs
}
