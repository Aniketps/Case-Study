import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CanceledTicket,
  CreateCancellationRequest,
  UpdateCancellationStatusRequest,
} from '../models/ticket.model';
import { ApiResponse } from '../models/api-response.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class CancelService {
  private base: string;

  constructor(private http: HttpClient, private apiConfig: ApiConfigService) {
    this.base = `${apiConfig.baseUrl}/cancel`;
  }

  /** POST /api/v1/cancel */
  create(req: CreateCancellationRequest): Observable<ApiResponse<CanceledTicket>> {
    const body = {
      userId:         String(req.userId),
      movieId:        String(req.movieId),
      sitNo:          req.sitNo,
      ticketImageUrl: req.ticketImageUrl ?? '',
    };
    return this.http.post<ApiResponse<CanceledTicket>>(this.base, body);
  }

  /** GET /api/v1/cancel/:cancelId */
  getById(cancelId: number): Observable<ApiResponse<CanceledTicket>> {
    return this.http.get<ApiResponse<CanceledTicket>>(`${this.base}/${cancelId}`);
  }

  /** PUT /api/v1/cancel/:cancelId — body: { status: string } */
  updateStatus(
    cancelId: number,
    req: UpdateCancellationStatusRequest
  ): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.base}/${cancelId}`, {
      status: req.status,
    });
  }
}
