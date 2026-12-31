export type Status = 'loading' | 'success' | 'error';

export interface FeatureState {
  readonly status: Status;
  readonly error: string | null;
}

type Shape = Partial<Record<Status, object>>;

declare const fields: unique symbol;
export interface Fields<F extends Shape> {
  [fields]: F;
}

type Build<F extends Shape> = {
  [S in Status]: { status: S } & (S extends keyof F ? F[S] : unknown);
}[Status];

interface DefaultShape<T> {
  success: [T] extends [void] ? object : { data: T };
  error: { error: string };
}

export type State<T = void> = [T] extends [Fields<infer F>] ? Build<F> : Build<DefaultShape<T>>;

// export type State<T, K extends string = 'data'> =
//   | { status: 'loading' }
//   | ({ status: 'success' } & Record<K, T>)
//   | { status: 'error'; error: string };
