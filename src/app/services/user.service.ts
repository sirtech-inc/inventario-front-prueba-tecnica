import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse } from '../interfaces/api.interface';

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



@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  createUser(payload: CreateUserPayload): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(`${this.baseUrl}User`, payload);
  }
}
