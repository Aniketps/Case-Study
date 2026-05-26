import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { User, CreateUserRequest, UpdateUserRequest } from '../models/user.model';
import { ApiResponse, PaginatedResponse } from '../models/api-response.model';
import { TicketRequest, CanceledTicket } from '../models/ticket.model';
import { ApiConfigService } from './api-config.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private base: string;

  constructor(private http: HttpClient, private apiConfig: ApiConfigService) {
    this.base = `${apiConfig.baseUrl}/users`;
  }

  /** GET /api/v1/users?page=1  — backend returns { data: User[], ... } */
  getUsersList(page = 1): Observable<PaginatedResponse<User>> {
    const params = new HttpParams().set('page', page);
    return this.http.get<PaginatedResponse<User>>(this.base, { params });
  }

  /** Alias used by some older components */
  getAll(page = 1): Observable<PaginatedResponse<User>> {
    return this.getUsersList(page);
  }

  /** GET /api/v1/users/:userId */
  getById(userId: number): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.base}/${userId}`);
  }

  /** POST /api/v1/users */
  create(req: CreateUserRequest): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(this.base, req);
  }

  /** PUT /api/v1/users/:userId */
  update(userId: number, req: UpdateUserRequest): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.base}/${userId}`, req);
  }

  /** DELETE /api/v1/users/:userId */
  delete(userId: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${userId}`);
  }

  /** GET /api/v1/users/:userId/tickets/requested?page=1 */
  getRequestedTickets(userId: number, page = 1): Observable<PaginatedResponse<TicketRequest>> {
    const params = new HttpParams().set('page', page);
    return this.http.get<PaginatedResponse<TicketRequest>>(
      `${this.base}/${userId}/tickets/requested`,
      { params }
    );
  }

  /** GET /api/v1/users/tickets/requested/:requestId */
  getRequestedTicketById(requestId: number): Observable<ApiResponse<TicketRequest>> {
    return this.http.get<ApiResponse<TicketRequest>>(
      `${this.base}/tickets/requested/${requestId}`
    );
  }

  /** GET /api/v1/users/:userId/tickets/canceled?page=1 */
  getCanceledTickets(userId: number, page = 1): Observable<PaginatedResponse<CanceledTicket>> {
    const params = new HttpParams().set('page', page);
    return this.http.get<PaginatedResponse<CanceledTicket>>(
      `${this.base}/${userId}/tickets/canceled`,
      { params }
    );
  }

  /** GET /api/v1/users/tickets/canceled/:cancelId */
  getCanceledTicketById(cancelId: number): Observable<ApiResponse<CanceledTicket>> {
    return this.http.get<ApiResponse<CanceledTicket>>(
      `${this.base}/tickets/canceled/${cancelId}`
    );
  }
}
