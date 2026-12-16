import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Profile, ProfileUpdateRequest } from '../models/profile.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  constructor(private http: HttpClient) {}

  getProfileByUserId(userId: number): Observable<Profile> {
    return this.http.get<Profile>(API_ENDPOINTS.profiles + '/' + userId);
  }

  updateProfile(userId: number, request: ProfileUpdateRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(API_ENDPOINTS.profiles + '/' + userId, request);
  }

  uploadProfileImage(userId: number, image: File): Observable<{ message: string }> {
    const formData = new FormData();
    formData.append('image', image);
    return this.http.post<{ message: string }>(
      API_ENDPOINTS.profiles + '/' + userId + '/image',
      formData,
    );
  }
}
