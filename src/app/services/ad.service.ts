import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Ad, AdUpdateRequest } from '../models/ad.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class AdService {
  constructor(private http: HttpClient) {}

  getAds(): Observable<Ad[]> {
    return this.http.get<Ad[]>(API_ENDPOINTS.ads);
  }

  getAdById(adId: number): Observable<Ad> {
    return this.http.get<Ad>(API_ENDPOINTS.ads + '/' + adId);
  }

  getAdsByCategory(categoryId: number): Observable<Ad[]> {
    return this.http.get<Ad[]>(API_ENDPOINTS.ads + '/category/' + categoryId);
  }

  getAdsByUser(userId: number): Observable<Ad[]> {
    return this.http.get<Ad[]>(API_ENDPOINTS.ads + '/user/' + userId);
  }

  searchAds(keyword: string): Observable<Ad[]> {
    const encodedKeyword = encodeURIComponent(keyword);
    return this.http.get<Ad[]>(API_ENDPOINTS.ads + '/search?keyword=' + encodedKeyword);
  }

  createAd(formData: FormData): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(API_ENDPOINTS.ads, formData);
  }

  updateAd(adId: number, request: AdUpdateRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(API_ENDPOINTS.ads + '/' + adId, request);
  }

  deleteAd(adId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(API_ENDPOINTS.ads + '/' + adId);
  }
}
