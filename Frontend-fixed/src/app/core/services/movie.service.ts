import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Movie, CreateMovieRequest } from '../models/movie.model';
import { ApiResponse, PaginatedResponse } from '../models/api-response.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private base: string;

  constructor(private http: HttpClient, private apiConfig: ApiConfigService) {
    this.base = `${apiConfig.baseUrl}/movies`;
  }

  /** GET /api/v1/movies?page=1  — backend returns { data: Movie[], ... } */
  getAll(page = 1): Observable<PaginatedResponse<Movie>> {
    const params = new HttpParams().set('page', page);
    return this.http.get<PaginatedResponse<Movie>>(this.base, { params });
  }

  /** Fetch page 1 and return the flat Movie[] array */
  getMoviesList(page = 1): Observable<Movie[]> {
    return this.getAll(page).pipe(map((res) => res.data ?? []));
  }

  /** GET /api/v1/movies/:movieId */
  getById(movieId: number): Observable<ApiResponse<Movie>> {
    return this.http.get<ApiResponse<Movie>>(`${this.base}/${movieId}`);
  }

  /** POST /api/v1/movies */
  create(req: CreateMovieRequest): Observable<ApiResponse<Movie>> {
    return this.http.post<ApiResponse<Movie>>(this.base, req);
  }

  /** PUT /api/v1/movies/:movieId */
  update(movieId: number, req: CreateMovieRequest): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.base}/${movieId}`, req);
  }

  /** DELETE /api/v1/movies/:movieId */
  delete(movieId: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${movieId}`);
  }
}
