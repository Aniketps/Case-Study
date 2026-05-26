# 🎬 Theater Booking System — Angular Frontend

A complete Angular 17 admin panel for managing the Theater Booking System REST API.

## Features

- **Dashboard** — Stats overview: users, theaters, movies, ticket requests, allocations, cancellations
- **Users** — List, create, edit, delete users
- **Theaters** — List, create, edit, delete theaters
- **Movies** — List, create, edit, delete movies linked to theaters
- **Ticket Requests** — Submit new requests, allocate or reject IN QUEUE requests
- **Cancellations** — Submit cancellation requests, approve or reject them

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # TypeScript interfaces (User, Theater, Movie, Ticket, etc.)
│   │   └── services/        # Mock data services (drop-in replaceable with HttpClient)
│   ├── features/
│   │   ├── dashboard/
│   │   ├── users/
│   │   ├── theaters/
│   │   ├── movies/
│   │   ├── tickets/
│   │   └── cancellations/
│   └── shared/
│       ├── components/      # StatusBadge, ConfirmModal, PageHeader, LoadingSpinner, Toast
│       └── shared.module.ts
├── environments/
│   ├── environment.ts       # Dev — set apiBaseUrl here
│   └── environment.prod.ts
├── index.html
├── main.ts
└── styles.scss
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Angular CLI 17: `npm install -g @angular/cli@17`

### Install & Run

```bash
npm install
ng serve
```

Open your browser at `http://localhost:4200`

## Switching to the Real Backend

All mock services are in `src/app/core/services/`. Each service method returns an `Observable` identical to what `HttpClient` would return.

To connect the real API (`http://localhost:8080/api/v1`):

1. Add `HttpClientModule` to `AppModule` imports
2. Inject `HttpClient` in each service
3. Replace the `of(...)` mock calls with `this.http.get(...)` / `this.http.post(...)` etc.
4. Update `src/environments/environment.ts` with the correct `apiBaseUrl`

Example swap in `user.service.ts`:

```typescript
// MOCK (current)
getAll(pageSize = 10) {
  return of({ data: { '1': this.users }, msg: '...', pages: 1 }).pipe(delay(300));
}

// REAL (after swap)
getAll(pageSize = 10) {
  return this.http.get<PaginatedResponse<User>>(
    `${this.base}/users?s=${pageSize}`
  );
}
```

## Tech Stack

- Angular 17 (NgModule, lazy-loaded feature modules)
- RxJS 7
- SCSS
- TypeScript 5.2
- No third-party UI library — pure custom CSS

## API Coverage

| Method | Endpoint | Feature |
|--------|----------|---------|
| POST/GET/PUT/DELETE | `/api/v1/users` | Users module |
| GET | `/api/v1/users/tickets/canceled` | Cancellations |
| GET | `/api/v1/users/tickets/requested` | Tickets |
| POST/GET/PUT/DELETE | `/api/v1/theaters` | Theaters module |
| POST/GET/PUT/DELETE | `/api/v1/movies` | Movies module |
| POST/PUT | `/api/v1/request` | Tickets module |
| POST/PUT | `/api/v1/cancel` | Cancellations module |
