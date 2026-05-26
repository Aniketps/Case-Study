import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse, PaginatedResponse } from '../models/api-response.model';
import {
  TicketRequest,
  CanceledTicket,
  CreateTicketRequest,
  UpdateTicketStatusRequest,
  CreateCancellationRequest,
  UpdateCancellationStatusRequest,
} from '../models/ticket.model';
import { ApiConfigService } from './api-config.service';

export interface OfferResponse {
  movieId: string;
  offer: string;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private base: string;
  private requestBase: string;
  private cancelBase: string;
  private usersBase: string;

  constructor(private http: HttpClient, private apiConfig: ApiConfigService) {
    this.base        = `${apiConfig.baseUrl}/tickets`;
    this.requestBase = `${apiConfig.baseUrl}/request`;
    this.cancelBase  = `${apiConfig.baseUrl}/cancel`;
    this.usersBase   = `${apiConfig.baseUrl}/users`;
  }

  // ─────────────── Ticket Requests ───────────────

  /**
   * POST /api/v1/request
   * Backend RequestQueueModel expects string fields: userId, movieId.
   * dateOfCreation and status are set by the backend — do NOT send them.
   */
  createRequest(req: CreateTicketRequest): Observable<ApiResponse<TicketRequest>> {
    const body = {
      userId:  String(req.userId),
      movieId: String(req.movieId),
    };
    return this.http.post<ApiResponse<TicketRequest>>(this.requestBase, body);
  }

  /** GET /api/v1/request/:requestId */
  getRequestById(requestId: number): Observable<ApiResponse<TicketRequest>> {
    return this.http.get<ApiResponse<TicketRequest>>(`${this.requestBase}/${requestId}`);
  }

  /** PUT /api/v1/request/:requestId — body: { status } */
  updateRequestStatus(
    requestId: number,
    req: UpdateTicketStatusRequest
  ): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.requestBase}/${requestId}`, {
      status: req.status,
    });
  }

  /**
   * Fetch ticket requests for a specific user.
   * GET /api/v1/users/:userId/tickets/requested?page=1
   */
  getUserRequestsList(userId: number, page = 1): Observable<TicketRequest[]> {
    const params = new HttpParams().set('page', page);
    return this.http
      .get<PaginatedResponse<TicketRequest>>(
        `${this.usersBase}/${userId}/tickets/requested`,
        { params }
      )
      .pipe(map((res) => res.data ?? []));
  }

  // ─────────────── Cancellations ───────────────

  /**
   * POST /api/v1/cancel
   * Backend expects: userId, movieId (as strings), sitNo, ticketImageUrl.
   * dateOfCreation and status are set server-side.
   */
  createCancellation(req: CreateCancellationRequest): Observable<ApiResponse<CanceledTicket>> {
    const body = {
      userId:         String(req.userId),
      movieId:        String(req.movieId),
      sitNo:          req.sitNo,
      ticketImageUrl: req.ticketImageUrl ?? '',
    };
    return this.http.post<ApiResponse<CanceledTicket>>(this.cancelBase, body);
  }

  /** GET /api/v1/cancel/:cancelId */
  getCancellationById(cancelId: number): Observable<ApiResponse<CanceledTicket>> {
    return this.http.get<ApiResponse<CanceledTicket>>(`${this.cancelBase}/${cancelId}`);
  }

  /** PUT /api/v1/cancel/:cancelId — body: { status } */
  updateCancellationStatus(
    cancelId: number,
    req: UpdateCancellationStatusRequest
  ): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.cancelBase}/${cancelId}`, {
      status: req.status,
    });
  }

  /**
   * Fetch canceled tickets for a specific user.
   * GET /api/v1/users/:userId/tickets/canceled?page=1
   */
  getUserCancellationsList(userId: number, page = 1): Observable<CanceledTicket[]> {
    const params = new HttpParams().set('page', page);
    return this.http
      .get<PaginatedResponse<CanceledTicket>>(
        `${this.usersBase}/${userId}/tickets/canceled`,
        { params }
      )
      .pipe(map((res) => res.data ?? []));
  }

  // ─────────────── Payments & Offers ───────────────

  /**
   * POST /api/v1/tickets/pay — body: { requestId, cancelId }
   */
  completePayment(requestId: string, cancelId: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/pay`, { requestId, cancelId });
  }

  /**
   * GET /api/v1/tickets/offer?movieId=:movieId
   */
  getCurrentOffer(movieId: string): Observable<ApiResponse<OfferResponse>> {
    const params = new HttpParams().set('movieId', movieId);
    return this.http.get<ApiResponse<OfferResponse>>(`${this.base}/offer`, { params });
  }
}
