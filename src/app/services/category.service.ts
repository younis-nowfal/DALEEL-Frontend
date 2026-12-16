import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Category } from '../models/category.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  constructor(private http: HttpClient) {}

  getMainCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(API_ENDPOINTS.mainCategories);
  }

  getCategoryById(categoryId: number): Observable<Category> {
    return this.http.get<Category>(API_ENDPOINTS.categories + '/' + categoryId);
  }

  getCategoryChildren(parentCategoryId: number): Observable<Category[]> {
    return this.http.get<Category[]>(
      API_ENDPOINTS.categories + '/' + parentCategoryId + '/children',
    );
  }
}
