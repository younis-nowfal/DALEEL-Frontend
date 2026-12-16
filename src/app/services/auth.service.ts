import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponseData, RegisterRequest, UserDto } from '../models/auth.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'ads_platform_token';
  private userKey = 'ads_platform_user';
  private profileImageKey = 'ads_platform_profile_image';

  private currentUserSubject = new BehaviorSubject<UserDto | null>(this.readStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  private profileImageSubject = new BehaviorSubject<string | null>(
    localStorage.getItem(this.profileImageKey),
  );
  profileImage$ = this.profileImageSubject.asObservable();

  constructor(private http: HttpClient) {}

  register(request: RegisterRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(API_ENDPOINTS.register, request);
  }

  login(request: LoginRequest): Observable<LoginResponseData> {
    return this.http.post<LoginResponseData>(API_ENDPOINTS.login, request).pipe(
      tap((response) => {
        if (response && response.token) {
          localStorage.setItem(this.tokenKey, response.token);
          localStorage.setItem(this.userKey, JSON.stringify(response.user));
          this.currentUserSubject.next(response.user);
        }
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem(this.profileImageKey);
    this.currentUserSubject.next(null);
    this.profileImageSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): UserDto | null {
    return this.currentUserSubject.value;
  }

  getCurrentUserId(): number | null {
    const user = this.getCurrentUser();
    if (user) {
      return user.userId;
    }
    return null;
  }

  getProfileImage(): string | null {
    return this.profileImageSubject.value;
  }

  setProfileImage(imageUrl: string | null): void {
    if (imageUrl) {
      localStorage.setItem(this.profileImageKey, imageUrl);
    } else {
      localStorage.removeItem(this.profileImageKey);
    }
    this.profileImageSubject.next(imageUrl);
  }

  private readStoredUser(): UserDto | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as UserDto;
    } catch {
      return null;
    }
  }
}
