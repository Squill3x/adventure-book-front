import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { AppUser, CreateUser } from '../model/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly _http: HttpClient = inject(HttpClient);

  public me(): Observable<AppUser> {
    return this._http.get<AppUser>(`/users/me`);
  }

  public create(user: CreateUser): Observable<AppUser> {
    return this._http.post<AppUser>(`/users`, user);
  }
}
