import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product, ProductUpdateRequest } from '../models/product.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(API_ENDPOINTS.businessItems);
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(API_ENDPOINTS.businessItems + '/' + id);
  }

  getByCategoryId(categoryId: number): Observable<Product[]> {
    return this.http.get<Product[]>(
      API_ENDPOINTS.businessItems + '/business-category/' + categoryId,
    );
  }

  createProduct(formData: FormData): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(API_ENDPOINTS.businessItems, formData);
  }

  updateProduct(id: number, request: ProductUpdateRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(API_ENDPOINTS.businessItems + '/' + id, request);
  }

  deleteProduct(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(API_ENDPOINTS.businessItems + '/' + id);
  }
}
