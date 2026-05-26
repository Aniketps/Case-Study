import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Theater, CreateTheaterRequest } from '../models/theater.model';
import { ApiResponse, PaginatedResponse } from '../models/api-response.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class TheaterService {
  private base: string;

  constructor(private http: HttpClient, private apiConfig: ApiConfigService) {
    this.base = `${apiConfig.baseUrl}/theaters`;
  }

  /** GET /api/v1/theaters?page=1  — backend returns { data: Theater[], ... } */
  getAll(page = 1): Observable<PaginatedResponse<Theater>> {
    const params = new HttpParams().set('page', page);
    return this.http.get<PaginatedResponse<Theater>>(this.base, { params });
  }

  /** Fetch page 1 and return the flat Theater[] array */
  getTheatersList(page = 1): Observable<Theater[]> {
    return this.getAll(page).pipe(map((res) => res.data ?? []));
  }

  /** GET /api/v1/theaters/:theaterId */
  getById(theaterId: number): Observable<ApiResponse<Theater>> {
    return this.http.get<ApiResponse<Theater>>(`${this.base}/${theaterId}`);
  }

  /** POST /api/v1/theaters */
  create(req: CreateTheaterRequest): Observable<ApiResponse<Theater>> {
    return this.http.post<ApiResponse<Theater>>(this.base, req);
  }

  /** PUT /api/v1/theaters/:theaterId */
  update(theaterId: number, req: CreateTheaterRequest): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.base}/${theaterId}`, req);
  }

  /** DELETE /api/v1/theaters/:theaterId */
  delete(theaterId: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${theaterId}`);
  }
}
