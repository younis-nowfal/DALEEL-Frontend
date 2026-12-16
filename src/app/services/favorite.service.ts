import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdFavorite } from '../models/favorite.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  constructor(private http: HttpClient) {}

  getFavoritesByUser(userId: number): Observable<AdFavorite[]> {
    return this.http.get<AdFavorite[]>(API_ENDPOINTS.adFavorites + '/user/' + userId);
  }

  addFavorite(adId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(API_ENDPOINTS.adFavorites, { adId: adId });
  }

  removeFavorite(adId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(API_ENDPOINTS.adFavorites + '/' + adId);
  }

  isFavorite(adId: number): Observable<{ isFavorite: boolean }> {
    return this.http.get<{ isFavorite: boolean }>(API_ENDPOINTS.adFavorites + '/check/' + adId);
  }
}
