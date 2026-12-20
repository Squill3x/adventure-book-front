type AnyObject = Record<string, unknown>;

export enum InterceptName {
  authInterceptor = 'authInterceptor',
  noAuthInterceptor = 'noAuthInterceptor',
}

type _RouteState = Pick<AnyObject, 'returnUrl' | 'message' | 'disable'>;

export interface RouteState extends _RouteState {
  returnUrl: string;
  message: string;
  disable: InterceptName[];
}
