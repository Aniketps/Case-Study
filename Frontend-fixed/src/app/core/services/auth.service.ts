import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiConfigService } from './api-config.service';

export type UserRole = 'CUSTOMER' | 'THEATER' | null;

export interface AuthUser {
  id: number;
  name: string;
  role: UserRole;
  contactNo?: string;
  city?: string;
  theaterName?: string;
  token?: string;
}

const STORAGE_KEY = 'cineticket_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser: AuthUser | null = null;
  private base: string;

  constructor(private http: HttpClient, private apiConfig: ApiConfigService) {
    this.base = apiConfig.baseUrl;
    // Restore session from localStorage on app start
    this.restoreSession();
  }

  private restoreSession(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.currentUser = JSON.parse(stored);
      }
    } catch {
      this.currentUser = null;
    }
  }

  private persistSession(user: AuthUser): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  private clearSession(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  getToken(): string | null {
    return this.currentUser?.token ?? null;
  }

  /**
   * Customer login — POST /api/v1/users/login
   * Backend uses @RequestAttribute, so credentials go as request headers.
   * Backend response: { data: { token, userId, userName, role }, msg }
   */
  customerLogin(contactNo: string, password: string): Observable<AuthUser> {
    console.log(contactNo);
    console.log(password);
    return this.http
      .post<any>(`${this.base}/users/login`, null, {
        headers: {
          userName: contactNo,
          password: password,
        },
      })
      .pipe(
        map((res) => {
          const d = res.data ?? res;
          const user: AuthUser = {
            id: d.userId ?? d.USERID,
            name: `${d.firstName ?? d.USERNAME ?? contactNo}`.trim(),
            role: 'CUSTOMER',
            contactNo: d.contactNo ?? contactNo,
            city: d.city,
            token: d.token,
          };
          this.currentUser = user;
          this.persistSession(user);
          return user;
        }),
        catchError((err) =>
          throwError(() => ({
            message:
              err.error?.error ??
              err.error?.message ??
              'Login failed. Check your credentials.',
          }))
        )
      );
  }

  /**
   * Customer register — POST /api/v1/users
   * After registration, immediately log in to obtain a JWT token.
   */
  customerRegister(data: {
    firstName: string;
    lastName: string;
    contactNo: string;
    city: string;
    state: string;
    password?: string;
  }): Observable<AuthUser> {
    return this.http.post<any>(`${this.base}/users`, data).pipe(
      map((res) => {
        const d = res.data ?? res;
        console.log(d);
        // Registration response doesn't return a token — we store a stub
        // and the component will navigate to login or we auto-login below.
        const user: AuthUser = {
          id: d.userId ?? d.USERID,
          name: `${d.firstName ?? ''} ${d.lastName ?? ''}`.trim(),
          role: 'CUSTOMER',
          contactNo: d.contactNo ?? data.contactNo,
          city: d.city ?? data.city,
          token: d.token, // may be undefined until auto-login
        };
        this.currentUser = user;
        this.persistSession(user);
        return user;
      }),
      catchError((err) => {
        console.log(err);
        return throwError(() => ({
          message:
            err.error?.error ??
            err.error?.message ??
            'Registration failed.',
        }))
      }
      )
    );
  }

  /**
   * Theater login — POST /api/v1/users/login with theater/admin credentials.
   * Sets role to THEATER for theater-owner accounts.
   */
  theaterLogin(username: string, password: string): Observable<AuthUser> {
    return this.http
      .post<any>(`${this.base}/users/login`, null, {
        headers: {
          userName: username,
          password: password,
        },
      })
      .pipe(
        map((res) => {
          const d = res.data ?? res;
          const user: AuthUser = {
            id: d.userId ?? d.USERID,
            name: d.theaterName ?? d.firstName ?? d.USERNAME ?? username,
            role: 'THEATER',
            theaterName: d.theaterName,
            city: d.city,
            token: d.token,
          };
          this.currentUser = user;
          this.persistSession(user);
          return user;
        }),
        catchError((err) =>
          throwError(() => ({
            message:
              err.error?.error ??
              err.error?.message ??
              'Login failed.',
          }))
        )
      );
  }

  logout(): void {
    this.currentUser = null;
    this.clearSession();
  }

  getUser(): AuthUser | null {
    return this.currentUser;
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null && !!this.currentUser.token;
  }

  getRole(): UserRole {
    return this.currentUser?.role ?? null;
  }
}
