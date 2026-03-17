import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CreateUserPayload {
  fullname: string;
  username: string;
  password: string;
  rolId: number;
}

export interface User {
  id: number;
  fullname: string;
  username: string;
  rolId: number;
  status: boolean;
  createAt: string;
}

export interface CreateUserResponse {
  message: string;
  success: boolean;
  data: User;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  createUser(payload: CreateUserPayload): Observable<CreateUserResponse> {
    return this.http.post<CreateUserResponse>(`${this.baseUrl}User`, payload);
  }
}
