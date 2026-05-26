import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService, private router: Router) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const token = this.auth.getToken();

    // Attach Bearer token if available (skip if request already has auth headers)
    const authReq =
      token && !req.headers.has('userName')
        ? req.clone({
            setHeaders: { Authorization: `Bearer ${token}` },
          })
        : req;

    return next.handle(authReq).pipe(
      catchError((err: HttpErrorResponse) => {
        // Auto-logout on 401 Unauthorized
        if (err.status === 401) {
          this.auth.logout();
          this.router.navigate(['/auth/customer-login']);
        }
        // Normalize error shape for consumers
        const message =
          err.error?.error ??
          err.error?.message ??
          `HTTP ${err.status}: ${err.statusText}`;
        return throwError(() => ({ message, status: err.status }));
      })
    );
  }
}
