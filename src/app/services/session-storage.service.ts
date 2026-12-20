import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SessionStorageService {
  private readonly _storage: Storage = sessionStorage;

  public set<T>(key: string, value: T): void {
    this._storage.setItem(key, JSON.stringify(value));
  }

  public get<T>(key: string, defaultValue?: T): T {
    const rawValue = this._storage.getItem(key);
    const value = rawValue ? JSON.parse(rawValue) : null;
    return value || defaultValue;
  }

  public remove<T>(key: string): T {
    const value = this.get(key);
    this._storage.removeItem(key);
    return value as T;
  }

  public clear(): void {
    this._storage.clear();
  }
}
