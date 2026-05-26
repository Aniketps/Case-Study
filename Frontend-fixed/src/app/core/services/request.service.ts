import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  TicketRequest,
  CreateTicketRequest,
  UpdateTicketStatusRequest,
} from '../models/ticket.model';
import { ApiResponse } from '../models/api-response.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class RequestService {
  private base: string;

  constructor(private http: HttpClient, private apiConfig: ApiConfigService) {
    this.base = `${apiConfig.baseUrl}/request`;
  }

  /** POST /api/v1/request */
  create(req: CreateTicketRequest): Observable<ApiResponse<TicketRequest>> {
    const body = {
      userId:  String(req.userId),
      movieId: String(req.movieId),
    };
    return this.http.post<ApiResponse<TicketRequest>>(this.base, body);
  }

  /** GET /api/v1/request/:requestId */
  getById(requestId: number): Observable<ApiResponse<TicketRequest>> {
    return this.http.get<ApiResponse<TicketRequest>>(`${this.base}/${requestId}`);
  }

  /** PUT /api/v1/request/:requestId — body: { status: string } */
  updateStatus(
    requestId: number,
    req: UpdateTicketStatusRequest
  ): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.base}/${requestId}`, {
      status: req.status,
    });
  }
}
