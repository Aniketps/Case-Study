import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TicketService } from '../../../../core/services/ticket.service';
import { MovieService } from '../../../../core/services/movie.service';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { TicketRequest, TicketRequestStatus } from '../../../../core/models/ticket.model';
import { Movie } from '../../../../core/models/movie.model';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-ticket-list',
  templateUrl: './ticket-list.component.html',
  styleUrls: ['./ticket-list.component.scss']
})
export class TicketListComponent implements OnInit {
  tickets: TicketRequest[] = [];
  movies: Movie[] = [];
  users: User[] = [];
  loading = true;
  filterStatus = '';
  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;
  updatingId: number | null = null;

  constructor(
    private svc: TicketService,
    private movieSvc: MovieService,
    private userSvc: UserService,
    private auth: AuthService,
    public router: Router
  ) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    const userId = this.auth.getUser()?.id;
    if (!userId) { this.loading = false; return; }

    forkJoin({
      tickets: this.svc.getUserRequestsList(userId),
      movies:  this.movieSvc.getMoviesList(),
      users:   this.userSvc.getUsersList().pipe(),
    }).subscribe({
      next: ({ tickets, movies, users }) => {
        this.tickets = tickets;
        this.movies  = movies;
        this.users   = users.data ?? [];
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  get filtered(): TicketRequest[] {
    if (!this.filterStatus) return this.tickets;
    return this.tickets.filter(t => t.status === this.filterStatus);
  }

  getMovieName(id: number): string {
    return this.movies.find(m => m.movieId === id)?.movieName || `Movie #${id}`;
  }

  getUserName(id: number): string {
    const u = this.users.find(u => u.userId === id);
    return u ? `${u.firstName} ${u.lastName}` : `User #${id}`;
  }

  updateStatus(requestId: number, status: TicketRequestStatus) {
    this.updatingId = requestId;
    this.svc.updateRequestStatus(requestId, { status }).subscribe({
      next: () => {
        this.updatingId = null;
        this.toastMsg = `Status updated to ${status}`; this.toastType = 'success'; this.toastTrigger++;
        this.load();
      },
      error: (err: any) => {
        this.updatingId = null;
        this.toastMsg = err.message || 'Update failed'; this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}
