import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Business, BusinessUpdateRequest } from '../models/business.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class BusinessService {
  constructor(private http: HttpClient) {}

  getBusinesses(): Observable<Business[]> {
    return this.http.get<Business[]>(API_ENDPOINTS.businesses);
  }

  getBusinessById(id: number): Observable<Business> {
    return this.http.get<Business>(API_ENDPOINTS.businesses + '/' + id);
  }

  getBusinessByUser(userId: number): Observable<Business> {
    return this.http.get<Business>(API_ENDPOINTS.businesses + '/user/' + userId);
  }

  searchBusinesses(keyword: string): Observable<Business[]> {
    return this.http.get<Business[]>(
      API_ENDPOINTS.businesses + '/search?keyword=' + encodeURIComponent(keyword),
    );
  }

  createBusiness(
    request: {
      regionId: number;
      businessName: string;
      description: string;
      phoneNumber: string;
      address: string;
    },
    logo: File | null,
  ): Observable<{ message: string }> {
    const formData = new FormData();
    formData.append('regionId', String(request.regionId));
    formData.append('businessName', request.businessName);
    formData.append('description', request.description);
    formData.append('phoneNumber', request.phoneNumber);
    formData.append('address', request.address);
    if (logo) {
      formData.append('logo', logo);
    }
    return this.http.post<{ message: string }>(API_ENDPOINTS.businesses, formData);
  }

  updateBusiness(id: number, request: BusinessUpdateRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(API_ENDPOINTS.businesses + '/' + id, request);
  }

  updateLogo(id: number, logo: File): Observable<{ message: string }> {
    const formData = new FormData();
    formData.append('logo', logo);
    return this.http.put<{ message: string }>(
      API_ENDPOINTS.businesses + '/' + id + '/logo',
      formData,
    );
  }

  deleteBusiness(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(API_ENDPOINTS.businesses + '/' + id);
  }
}
