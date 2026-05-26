import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TicketService } from '../../../../core/services/ticket.service';
import { MovieService } from '../../../../core/services/movie.service';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { CanceledTicket, CancellationStatus } from '../../../../core/models/ticket.model';
import { Movie } from '../../../../core/models/movie.model';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-cancellation-list',
  templateUrl: './cancellation-list.component.html',
  styleUrls: ['./cancellation-list.component.scss']
})
export class CancellationListComponent implements OnInit {
  cancellations: CanceledTicket[] = [];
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
      cancellations: this.svc.getUserCancellationsList(userId),
      movies:        this.movieSvc.getMoviesList(),
      users:         this.userSvc.getUsersList(),
    }).subscribe({
      next: ({ cancellations, movies, users }) => {
        this.cancellations = cancellations;
        this.movies        = movies;
        this.users         = users.data ?? [];
        this.loading       = false;
      },
      error: () => { this.loading = false; }
    });
  }

  get filtered(): CanceledTicket[] {
    if (!this.filterStatus) return this.cancellations;
    return this.cancellations.filter(c => c.status === this.filterStatus);
  }

  getMovieName(id: number): string {
    return this.movies.find(m => m.movieId === id)?.movieName || `Movie #${id}`;
  }

  getUserName(id: number): string {
    const u = this.users.find(u => u.userId === id);
    return u ? `${u.firstName} ${u.lastName}` : `User #${id}`;
  }

  updateStatus(cancelId: number, status: CancellationStatus) {
    this.updatingId = cancelId;
    this.svc.updateCancellationStatus(cancelId, { status }).subscribe({
      next: () => {
        this.updatingId = null;
        this.toastMsg = `Cancellation status updated to ${status}`; this.toastType = 'success'; this.toastTrigger++;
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
