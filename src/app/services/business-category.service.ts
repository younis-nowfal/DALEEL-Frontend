import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BusinessCategory, BusinessCategoryCreateRequest } from '../models/business-category.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class BusinessCategoryService {
  constructor(private http: HttpClient) {}

  getByBusinessId(businessId: number): Observable<BusinessCategory[]> {
    return this.http.get<BusinessCategory[]>(
      API_ENDPOINTS.businessCategories + '/business/' + businessId,
    );
  }

  create(request: BusinessCategoryCreateRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(API_ENDPOINTS.businessCategories, request);
  }

  update(id: number, request: { categoriesName: string }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(API_ENDPOINTS.businessCategories + '/' + id, request);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(API_ENDPOINTS.businessCategories + '/' + id);
  }
}
