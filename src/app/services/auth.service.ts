import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse } from '../interfaces/api.interface';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface AuthData {
  token: string;
  fullname: string;
  username: string;
  rol: string;
  expiration: string;
}

 

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = environment.apiUrl;
  readonly user = signal<AuthData | null>(this.readUser());

  constructor(private http: HttpClient) {}

  login(payload: LoginPayload): Observable<ApiResponse<AuthData>> {
    return this.http
      .post<ApiResponse<AuthData>>(`${this.baseUrl}Auth/login`, payload)
      .pipe(tap((res) => this.setSession(res.data)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }

  private setSession(data: AuthData): void {
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data));
    this.user.set(data);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getUser(): AuthData | null {
    return this.user();
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private readUser(): AuthData | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthData) : null;
  }
}

