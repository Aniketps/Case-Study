import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { MovieService } from '../../core/services/movie.service';
import { TheaterService } from '../../core/services/theater.service';
import { TicketService } from '../../core/services/ticket.service';
import { Movie, CreateMovieRequest } from '../../core/models/movie.model';
import { Theater } from '../../core/models/theater.model';
import {
  TicketRequest,
  TicketRequestStatus,
  CanceledTicket,
  CancellationStatus,
} from '../../core/models/ticket.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-theater-dashboard',
  templateUrl: './theater-dashboard.component.html',
  styleUrls: ['./theater-dashboard.component.scss']
})
export class TheaterDashboardComponent implements OnInit {
  activeSection = 'home';
  sidebarOpen = true;
  loading = false;

  movies: Movie[] = [];
  theaters: Theater[] = [];
  ticketRequests: TicketRequest[] = [];
  canceledTickets: CanceledTicket[] = [];

  showMovieForm = false;
  movieForm!: FormGroup;
  editingMovieId: number | null = null;
  savingMovie = false;

  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;
  showDeleteConfirm = false; deleteMovieId: number | null = null;
  updatingId: number | null = null;

  constructor(
    public auth: AuthService,
    private router: Router,
    private movieSvc: MovieService,
    private theaterSvc: TheaterService,
    private ticketSvc: TicketService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    if (!this.auth.isLoggedIn() || this.auth.getRole() !== 'THEATER') {
      this.router.navigate(['/auth/theater-login']);
      return;
    }
    this.load();
    this.initMovieForm();
  }

  load() {
    this.loading = true;
    forkJoin({
      movies:   this.movieSvc.getMoviesList(),
      theaters: this.theaterSvc.getTheatersList(),
    }).subscribe({
      next: ({ movies, theaters }) => {
        this.movies   = movies;
        this.theaters = theaters;
        this.loading  = false;
        // Ticket requests and cancellations are loaded separately
        // since they may need per-user iteration — loading page 1 of each
        this.loadTicketData();
      },
      error: (err) => {
        this.toastMsg    = err.message || 'Failed to load data.';
        this.toastType   = 'error';
        this.toastTrigger++;
        this.loading     = false;
      }
    });
  }

  private loadTicketData() {
    // The backend has no global GET-all for requests/cancellations.
    // They are scoped to a userId. Theater dashboards can see them via the
    // /api/v1/users/:userId/tickets/* endpoints for each registered user.
    // For now we load the currently-logged-in user's tickets as a sample.
    // To show ALL users' tickets, iterate over this.users (loaded in load()).
    const userId = this.auth.getUser()?.id;
    if (!userId) return;
    this.ticketSvc.getUserRequestsList(userId, 1).subscribe({
      next: (reqs) => (this.ticketRequests = reqs),
      error: () => {}
    });
    this.ticketSvc.getUserCancellationsList(userId, 1).subscribe({
      next: (cans) => (this.canceledTickets = cans),
      error: () => {}
    });
  }

  initMovieForm(movie?: Movie) {
    const fmt = (d: string) => (d ? d.substring(0, 16) : '');
    this.movieForm = this.fb.group({
      movieName:      [movie?.movieName || '', Validators.required],
      movieDate:      [movie ? fmt(movie.movieDate) : '', Validators.required],
      ticketPrice:    [movie?.ticketPrice || '', [Validators.required, Validators.pattern(/^\d+$/)]],
      posterUrl:      [movie?.posterUrl || ''],
      dateOfCreation: [movie ? fmt(movie.dateOfCreation) : fmt(new Date().toISOString())],
      theaterId:      [movie?.theaterId || '', Validators.required]
    });
  }

  openAddMovie()         { this.editingMovieId = null; this.initMovieForm(); this.showMovieForm = true; }
  openEditMovie(m: Movie){ this.editingMovieId = m.movieId; this.initMovieForm(m); this.showMovieForm = true; }

  saveMovie() {
    if (this.movieForm.invalid) { this.movieForm.markAllAsTouched(); return; }
    this.savingMovie = true;

    const val: CreateMovieRequest = {
      ...this.movieForm.value,
      theaterId: +this.movieForm.value.theaterId
    };
    if (val.movieDate && !val.movieDate.endsWith('Z'))
      val.movieDate = new Date(val.movieDate).toISOString();
    if (val.dateOfCreation && !val.dateOfCreation.endsWith('Z'))
      val.dateOfCreation = new Date(val.dateOfCreation).toISOString();

    const onSuccess = () => {
      this.savingMovie = false; this.showMovieForm = false;
      this.toastMsg    = this.editingMovieId ? 'Movie updated!' : 'Movie added!';
      this.toastType   = 'success'; this.toastTrigger++;
      this.load();
    };
    const onError = (err: any) => {
      this.savingMovie = false;
      this.toastMsg    = err.message || 'Error saving movie.';
      this.toastType   = 'error'; this.toastTrigger++;
    };

    if (this.editingMovieId) {
      this.movieSvc.update(this.editingMovieId, val).subscribe({ next: onSuccess, error: onError });
    } else {
      this.movieSvc.create(val).subscribe({ next: onSuccess, error: onError });
    }
  }

  confirmDeleteMovie(id: number) { this.deleteMovieId = id; this.showDeleteConfirm = true; }

  deleteMovie() {
    if (!this.deleteMovieId) return;
    this.movieSvc.delete(this.deleteMovieId).subscribe({
      next: () => {
        this.showDeleteConfirm = false;
        this.toastMsg = 'Movie deleted.'; this.toastType = 'success'; this.toastTrigger++;
        this.load();
      },
      error: (err: any) => {
        this.showDeleteConfirm = false;
        this.toastMsg = err.message || 'Error.'; this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }

  updateTicketStatus(requestId: number, status: TicketRequestStatus) {
    this.updatingId = requestId;
    this.ticketSvc.updateRequestStatus(requestId, { status }).subscribe({
      next: () => {
        this.updatingId = null;
        this.toastMsg   = `Ticket marked as ${status}.`;
        this.toastType  = 'success'; this.toastTrigger++;
        this.loadTicketData();
      },
      error: (err: any) => {
        this.updatingId = null;
        this.toastMsg   = err.message || 'Update failed.';
        this.toastType  = 'error'; this.toastTrigger++;
      }
    });
  }

  updateCancelStatus(cancelId: number, status: CancellationStatus) {
    this.updatingId = cancelId;
    this.ticketSvc.updateCancellationStatus(cancelId, { status }).subscribe({
      next: () => {
        this.updatingId = null;
        this.toastMsg   = `Cancellation marked as ${status}.`;
        this.toastType  = 'success'; this.toastTrigger++;
        this.loadTicketData();
      },
      error: (err: any) => {
        this.updatingId = null;
        this.toastMsg   = err.message || 'Update failed.';
        this.toastType  = 'error'; this.toastTrigger++;
      }
    });
  }

  getTheaterName(id: number) {
    return this.theaters.find(t => t.theaterId === id)?.theaterName || `Theater #${id}`;
  }
  formatDate(d: string) {
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  get inQueueRequests() { return this.ticketRequests.filter(t => t.status === 'pending'); }
  get user()            { return this.auth.getUser(); }
  get f()               { return this.movieForm.controls; }

  logout() { this.auth.logout(); this.router.navigate(['/auth/theater-login']); }
}
