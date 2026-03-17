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

export interface StockMovePayload {
  quantity: number;
  typeMove: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getProducts(page: number, take: number, searchName?: string): Observable<GetProductsResponse> {
    let params = new HttpParams()
      .set('Page', String(page))
      .set('Take', String(take));

    const trimmed = (searchName ?? '').trim();
    if (trimmed) {
      params = params.set('filters', `name:${trimmed}`);
    }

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

  moveStock(id: number, payload: StockMovePayload): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseUrl}Product/${id}/stock`, payload);
  }

  deleteProduct(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}Product/${id}`);
  }

  getLowStock(page: number, take: number, searchName?: string): Observable<GetProductsResponse> {
    let params = new HttpParams()
      .set('Page', String(page))
      .set('Take', String(take));

    const trimmed = (searchName ?? '').trim();
    if (trimmed) {
      params = params.set('filters', `name:${trimmed}`);
    }

    return this.http.get<GetProductsResponse>(`${this.baseUrl}Product/low-stock`, { params });
  }

  downloadLowStockPdf(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}Product/low-stock/pdf`, {
      responseType: 'blob',
    });
  }
}

