import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Region } from '../models/region.model';
import { API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class RegionService {
  constructor(private http: HttpClient) {}

  getRegions(): Observable<Region[]> {
    return this.http.get<Region[]>(API_ENDPOINTS.regions);
  }
}
