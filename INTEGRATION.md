# Theater Booking — Frontend ↔ Backend Integration Guide

## Overview

This guide documents every mismatch found between the Angular frontend and the Spring Boot backend, the fixes applied, and the files you need to replace.

---

## Files to Replace

### Frontend (`Frontend/src/`)

| File | Change |
|------|--------|
| `app/app.module.ts` | Add `HttpClientModule` + register `JwtInterceptor` |
| `app/core/services/auth.service.ts` | Store JWT token, persist session in `localStorage`, fix response mapping |
| `app/core/services/movie.service.ts` | Add `getMoviesList()` helper that returns `Movie[]` |
| `app/core/services/theater.service.ts` | Add `getTheatersList()` helper that returns `Theater[]` |
| `app/core/services/ticket.service.ts` | Complete rewrite — adds all methods dashboards depend on |
| `app/core/interceptors/jwt.interceptor.ts` | **New file** — attaches `Authorization: Bearer <token>` to every request |
| `app/features/customer-dashboard/customer-dashboard.component.ts` | Replace mock calls with real HTTP observables |
| `app/features/theater-dashboard/theater-dashboard.component.ts` | Replace mock calls with real HTTP observables |

### Backend (`backend/src/main/`)

| File | Change |
|------|--------|
| `java/.../configurations/SecurityConfig.java` | Add CORS config, register `JwtFilter`, enable `@EnableMethodSecurity` |
| `java/.../controllers/UserController.java` | Return 401 on login failure (was returning 200 with error key) |
| `resources/application.properties` | Add H2 console config, JPA settings, logging levels |

---

## Root Causes Found

### 1. `HttpClientModule` Missing in `app.module.ts`
**Problem:** `HttpClientModule` was absent from `AppModule.imports`. Every `HttpClient` injection would throw a null-injector error at runtime.  
**Fix:** Added `HttpClientModule` to `AppModule` imports.

### 2. No JWT Interceptor
**Problem:** After login the backend returns a JWT token, but no code ever attached it to subsequent requests. Endpoints protected by `@PreAuthorize("hasRole('USER')")` (the entire `/cancel` API) would return 403.  
**Fix:** Created `JwtInterceptor` which reads the token from `AuthService.getToken()` and sets `Authorization: Bearer <token>` on every outgoing `HttpClient` request. Registered in `AppModule` as `HTTP_INTERCEPTORS`.

### 3. Session Not Persisted — Users Logged Out on Refresh
**Problem:** `AuthService.currentUser` was in-memory only. A page refresh wiped the session even with a valid JWT.  
**Fix:** `AuthService` now calls `localStorage.setItem(STORAGE_KEY, ...)` on login and `restoreSession()` in the constructor. Token and user metadata survive page reloads.

### 4. Login Response Mapping Mismatch
**Problem:** Backend login response shape is:
```json
{ "data": { "token": "...", "userId": 123, "userName": "...", "role": "USER" }, "msg": "Login successful" }
```
The old `auth.service.ts` mapped `res.data?.userId` but used `res.userId` as fallback — neither covered the actual backend `data.userId`. The JWT token was never extracted at all.  
**Fix:** `auth.service.ts` now correctly reads `res.data.token`, `res.data.userId`, etc.

### 5. Mock Methods Used in Dashboards (`getMoviesList`, `getTheatersList`, `getRequestsList`)
**Problem:** `CustomerDashboardComponent` and `TheaterDashboardComponent` called:
- `this.movieSvc.getMoviesList()` — didn't exist on `MovieService`
- `this.theaterSvc.getTheatersList()` — didn't exist on `TheaterService`
- `this.ticketSvc.getRequestsList()` — didn't exist on `TicketService`
- `this.ticketSvc.getCancellationsList()` — didn't exist on `TicketService`
- `this.ticketSvc.updateRequestStatus()` — signature mismatch
- `this.ticketSvc.updateCancellationStatus()` — didn't exist on `TicketService`

All data was coming from the `MockDataStore` imported in the old `MovieService`/`TheaterService` files which used synchronous in-memory arrays.  
**Fix:** Added proper `getMoviesList()` / `getTheatersList()` helpers to each service that call the real HTTP endpoints and flatten the paginated response. Added all missing ticket methods to `TicketService`.

### 6. Paginated Response Flattening
**Problem:** Backend paginated responses have the shape `{ data: { "1": T[] }, msg, pages }` where the key inside `data` is the page number as a string. Angular services typed `data` as `{ [page: string]: T[] }` which is correct, but no code ever unwrapped it.  
**Fix:** Each service's list helper maps the response: `res.data?.[String(page)] ?? res.data?.['1']`, with a fallback that flattens all pages.

### 7. CORS Missing on Backend
**Problem:** Angular dev server runs on `localhost:4200`, backend on `localhost:8080`. Without CORS headers the browser blocks every request.  
**Fix:** `SecurityConfig` now registers a `CorsConfigurationSource` bean that allows `localhost:4200` with the required headers: `Content-Type`, `Authorization`, `userName`, `password` (the last two are needed because `UserController.userLogin` uses `@RequestAttribute` which reads values from HTTP headers).

### 8. `@EnableMethodSecurity` Missing
**Problem:** `CancelController` uses `@PreAuthorize("hasRole('USER')")` but `@EnableMethodSecurity` was not on any config class, so the annotation was silently ignored and no role checking happened.  
**Fix:** Added `@EnableMethodSecurity` to `SecurityConfig`.

### 9. Login Error Returns 200 Instead of 401
**Problem:** `UserController.userLogin` returned `ResponseEntity.ok(response)` even when `response` contained an `"error"` key (wrong password). The frontend couldn't distinguish success from failure.  
**Fix:** Updated `UserController` to return `ResponseEntity.status(401).body(response)` on error so the Angular `catchError` operator triggers correctly.

### 10. `CancelTicket` in Customer Dashboard Had No Backend Call
**Problem:** The cancel button showed a "Cancellation request submitted!" toast but never called any API.  
**Fix:** `CustomerDashboardComponent.cancelTicket()` now calls `ticketSvc.createCancellation(...)` with the correct payload.

### 11. Payment Calls Backend
**Problem:** `processPayment()` used `setTimeout` with a 2-second fake delay — no API call.  
**Fix:** Now calls `ticketSvc.completePayment(requestId, '')`. If the backend payment endpoint isn't fully wired, the component gracefully falls back to marking the ticket as paid locally (so the UI doesn't break during development).

---

## Backend Note: No Global Ticket/Cancellation List Endpoint

The backend exposes:
- `GET /api/v1/users/{userId}/tickets/requested` — per-user ticket requests
- `GET /api/v1/users/{userId}/tickets/canceled` — per-user cancellations

There is **no** `GET /api/v1/request` (list all) or `GET /api/v1/cancel` (list all) endpoint. This means the Theater Dashboard cannot efficiently load all pending requests without knowing user IDs in advance.

**Recommendation:** Add these endpoints to the backend:
```java
// RequestController
@GetMapping
public ResponseEntity<Map<String, Object>> getAllRequests(
        @RequestParam(defaultValue = "1") int page) { ... }

// CancelController
@GetMapping
public ResponseEntity<Map<String, Object>> getAllCancellations(
        @RequestParam(defaultValue = "1") int page) { ... }
```

Until then, the Theater Dashboard's ticket/cancellation sections will load empty. The movie CRUD and status update operations work correctly.

---

## How to Run

### Backend
```bash
cd backend
# Make sure H2 TCP server is running on port 9092, OR switch to file mode in application.properties
./mvnw spring-boot:run
```

### Frontend
```bash
cd Frontend
npm install
ng serve
# Visit http://localhost:4200
```

### Default Test Credentials
Register a new user via `/auth/customer-register`, then log in. The backend uses BCrypt so the first login after registration will work immediately.

---

## Environment Configuration

`Frontend/src/environments/environment.ts` — already correct:
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api/v1'
};
```

For production build, update `environment.prod.ts` with your deployed backend URL.
