import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse } from '../interfaces/api.interface';

export interface CreateProductPayload {
  name: string;
  categorie: string;
  description: string;
  price: number;
  stock: number;
}

export interface Product {
  id: number;
  name: string;
  categorie: string;
  description: string;
  price: number;
  stock: number;
}

export interface ProductsMeta {
  page: number;
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface GetProductsResponse {
  data: Product[];
  meta: ProductsMeta;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getProducts(page: number, take: number): Observable<GetProductsResponse> {
    const params = new HttpParams()
      .set('Page', String(page))
      .set('Take', String(take));

    return this.http.get<GetProductsResponse>(`${this.baseUrl}Product`, { params });
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}Product/${id}`);
  }

  updateProduct(id: number, payload: CreateProductPayload): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.baseUrl}Product/${id}`, payload);
  }

  createProduct(payload: CreateProductPayload): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(`${this.baseUrl}Product`, payload);
  }
}

