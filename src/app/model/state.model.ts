export type Status = 'loading' | 'success' | 'error';

export interface FeatureState {
  readonly status: Status;
  readonly error: string | null;
}
