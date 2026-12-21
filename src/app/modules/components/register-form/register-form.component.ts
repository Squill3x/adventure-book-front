import { AsyncPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  Signal,
  WritableSignal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  catchError,
  concat,
  defer,
  distinctUntilChanged,
  exhaustMap,
  filter,
  map,
  Observable,
  of,
  shareReplay,
  startWith,
  Subject,
  switchMap,
  take,
  tap,
} from 'rxjs';

import { ButtonDirective } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';

import { AuthState } from '../../../model/auth.model';
import { ModelFormGroup } from '../../../model/form.model';
import { CreateUser } from '../../../model/user.model';
import { AuthService } from '../../../services/auth.service';
import { UserService } from '../../../services/user.service';

type RegistrationPhase = 'idle' | 'creating' | 'signing-in' | 'success' | 'error' | 'sign-in-error';

interface RegistrationState {
  phase: RegistrationPhase;
  error: string | null;
}

interface FieldError {
  field: string;
  message: string;
}

type RegistrationForm = CreateUser & { confirmPassword: string };

const INITIAL_STATE: RegistrationState = { phase: 'idle', error: null };
const CREATE_ERROR = 'We could not create your account. Please try again.';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password: unknown = control.get('password')?.value;
  const confirmation: unknown = control.get('confirmPassword')?.value;
  return typeof password === 'string' &&
    typeof confirmation === 'string' &&
    password.length > 0 &&
    confirmation.length > 0 &&
    password !== confirmation
    ? { passwordMismatch: true }
    : null;
}

function registrationError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'We could not reach the server. Check your connection and try again.';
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
  selector: 'advbk-register-form',
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    RouterLink,
    ButtonDirective,
    IconFieldModule,
    InputIconModule,
    InputPasswordModule,
    InputTextModule,
    MessageModule,
  ],
  templateUrl: './register-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterFormComponent {
  private readonly _fb: FormBuilder = inject(FormBuilder);
  private readonly _user: UserService = inject(UserService);
  private readonly _auth: AuthService = inject(AuthService);
  private readonly _router: Router = inject(Router);

  // Forms
  public readonly form: ModelFormGroup<RegistrationForm> = this._fb.group(
    {
      username: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
      password: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
      confirmPassword: new FormControl<string>('', {
        nonNullable: true,
        validators: Validators.required,
      }),
    },
    { validators: passwordsMatch },
  );

  // Actions
  protected readonly submit$: Subject<void> = new Subject<void>();
  protected readonly hidePassword: WritableSignal<boolean> = signal<boolean>(true);
  protected readonly hideConfirmation: WritableSignal<boolean> = signal<boolean>(true);

  // Sources
  private readonly _authState$: Observable<AuthState> = toObservable(this._auth.state);

  private readonly _registration$: Observable<RegistrationState> = this.submit$.pipe(
    tap((): void => this.form.markAllAsTouched()),
    filter((): boolean => this.form.valid),
    map((): CreateUser => ({
      username: this.form.controls.username.value,
      password: this.form.controls.password.value,
    })),
    exhaustMap((credentials: CreateUser): Observable<RegistrationState> =>
      this._user.create(credentials).pipe(
        switchMap((): Observable<RegistrationState> =>
          concat(
            of<RegistrationState>({ phase: 'signing-in', error: null }),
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
                    ? { phase: 'success', error: null }
                    : {
                        phase: 'sign-in-error',
                        error: 'Your account was created, but sign-in failed. Please sign in.',
                      },
                ),
              );
            }),
          ),
        ),
        catchError((error: unknown): Observable<RegistrationState> => {
          const errors = fieldErrors(error);
          for (const field of ['username', 'password'] as const) {
            const messages = errors
              .filter((entry: FieldError): boolean => entry.field === field)
              .map((entry: FieldError): string => entry.message);
            if (messages.length) {
              const control = this.form.controls[field];
              control.setErrors({ ...control.errors, server: messages });
            }
          }
          const otherErrors = errors
            .filter((entry: FieldError): boolean => !['username', 'password'].includes(entry.field))
            .map((entry: FieldError): string => `${entry.field}: ${entry.message}`);
          return of({
            phase: 'error',
            error: [registrationError(error), ...otherErrors].join(' '),
          });
        }),
        startWith<RegistrationState>({ phase: 'creating', error: null }),
      ),
    ),
    tap((state: RegistrationState): void => {
      if (state.phase === 'success') {
        void this._router.navigateByUrl('/home');
      }
    }),
    startWith(INITIAL_STATE),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  // Selectors
  protected readonly loading$: Observable<boolean> = this._registration$.pipe(
    map((state: RegistrationState): boolean => ['creating', 'signing-in'].includes(state.phase)),
    distinctUntilChanged(),
  );
  protected readonly error$: Observable<string | null> = this._registration$.pipe(
    map((state: RegistrationState): string | null => state.error),
    distinctUntilChanged(),
  );

  protected serverErrors(control: FormControl<string>): string[] {
    const errors: unknown = control.getError('server');
    return Array.isArray(errors)
      ? errors.filter((message: unknown): message is string => typeof message === 'string')
      : [];
  }

  // State
  protected readonly state: Signal<RegistrationState> = toSignal(this._registration$, {
    initialValue: INITIAL_STATE,
  });
}
