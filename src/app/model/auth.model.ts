import { Fields, State } from './state.model';

export interface TokenRequest {
  username: string;
  password: string;
}

/** Shape used by ModelFormGroup */
export type LoginFormGroup = TokenRequest;

/** POST /api/v1/auth/token */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number; // seconds
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresAt: number; // epoch ms
}

export type AuthState = State<
  Fields<{
    success: { readonly session?: AuthSession };
    loading: object;
    error: { readonly error: string };
  }>
>;

export const InitialAuthState: AuthState = {
  status: 'success',
};

export type AuthEvent =
  | { type: 'login-start' }
  | { type: 'login-success'; session: AuthSession }
  | { type: 'login-failure'; error: string }
  | { type: 'logout' };
