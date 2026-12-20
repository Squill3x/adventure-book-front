import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  catchError,
  exhaustMap,
  map,
  merge,
  Observable,
  of,
  scan,
  startWith,
  Subject,
  tap,
} from 'rxjs';

import { SessionStorageService } from '../services/session-storage.service';
import {
  AuthEvent,
  AuthSession,
  AuthState,
  initialAuthState,
  TokenRequest,
  TokenResponse,
} from '../model/auth.model';

const SESSION_KEY = 'advbk.auth.session';
const TOKEN_URL = '/api/v1/auth/token';

const reduce = (state: AuthState, event: AuthEvent): AuthState => {
  if (event === null) {
    return state;
  }
  switch (event.type) {
    case 'login-start':
      return { ...state, status: 'loading', error: null };
    case 'login-success':
      return { status: 'success', error: null, session: event.session };
    case 'login-failure':
      return { status: 'error', error: event.error, session: null };
    case 'logout':
      return initialAuthState;
  }
};

const toSession = (response: TokenResponse, now: number = Date.now()): AuthSession => ({
  accessToken: response.access_token,
  tokenType: response.token_type,
  expiresAt: now + response.expires_in * 1000,
});

const isValid = (session: AuthSession | null): session is AuthSession =>
  session !== null && session.expiresAt > Date.now();

const FALLBACK_MESSAGE = 'We could not sign you in. Please try again.';

const toMessage = (error: unknown): string => {
  console.debug(error);

  if (!(error instanceof HttpErrorResponse)) {
    return FALLBACK_MESSAGE;
  }

  // status 0: the request never reached the API (network down, CORS, etc.)
  if (error.status === 0) {
    return 'We could not reach the server. Check your connection and try again.';
  }

  const { detail, title } = (error.error ?? {}) as { detail?: unknown; title?: unknown };
  const message: unknown = detail || title;
  return typeof message === 'string' && message.trim() ? message : FALLBACK_MESSAGE;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _http: HttpClient = inject(HttpClient);
  private readonly _storage: SessionStorageService = inject(SessionStorageService);

  // Initial state
  private readonly _initialState: AuthState = ((): AuthState => {
    const stored: AuthSession | null = this._storage.get(SESSION_KEY, null);
    return { ...initialAuthState, session: isValid(stored) ? stored : null };
  })();

  // Actions
  public readonly login$: Subject<TokenRequest> = new Subject<TokenRequest>();
  public readonly logout$: Subject<void> = new Subject<void>();

  // Sources
  private readonly _login$: Observable<AuthEvent> = this.login$.pipe(
    // exhaustMap ignores double submits while a request is in flight
    exhaustMap((credentials: TokenRequest): Observable<AuthEvent> =>
      this._http
        .post<TokenResponse>(TOKEN_URL, new HttpParams({ fromObject: { ...credentials } }))
        .pipe(
          map((response: TokenResponse): AuthSession => toSession(response)),
          tap((session: AuthSession): void => this._storage.set(SESSION_KEY, session)),
          map((session: AuthSession): AuthEvent => ({ type: 'login-success', session })),
          catchError((error: unknown): Observable<AuthEvent> =>
            of({ type: 'login-failure', error: toMessage(error) }),
          ),
          startWith<AuthEvent>({ type: 'login-start' }),
        ),
    ),
  );

  private readonly _logout$: Observable<AuthEvent> = this.logout$.pipe(
    tap((): void => void this._storage.remove(SESSION_KEY)),
    map((): AuthEvent => ({ type: 'logout' })),
  );

  // Selectors

  // State
  public readonly state: Signal<AuthState> = toSignal(
    merge(this._login$, this._logout$).pipe(scan(reduce, this._initialState)),
    { initialValue: this._initialState },
  );
}
