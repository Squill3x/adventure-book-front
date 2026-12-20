export type Authority = string;

export interface AppUser {
  readonly username: string;
  readonly enabled: boolean;
  readonly authorities: Authority[];
}

export interface CreateUser {
  readonly username: string;
  readonly password: string;
}
