import { Injectable } from '@angular/core';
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

  constructor(private http: HttpClient) {}

  login(payload: LoginPayload): Observable<ApiResponse<AuthData>> {
    return this.http
      .post<ApiResponse<AuthData>>(`${this.baseUrl}Auth/login`, payload)
      .pipe(tap((res) => this.setSession(res.data)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  private setSession(data: AuthData): void {
    localStorage.setItem(TOKEN_KEY, data.token);

    const user = {
      fullname: data.fullname,
      username: data.username,
      rol: data.rol,
      expiration: data.expiration
    }

    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getUser(): AuthData | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthData) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}

