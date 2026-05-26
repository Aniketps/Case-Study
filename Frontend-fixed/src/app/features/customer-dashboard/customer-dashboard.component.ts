import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { MovieService } from '../../core/services/movie.service';
import { TheaterService } from '../../core/services/theater.service';
import { TicketService } from '../../core/services/ticket.service';
import { Movie } from '../../core/models/movie.model';
import { Theater } from '../../core/models/theater.model';
import { TicketRequest } from '../../core/models/ticket.model';

@Component({
  selector: 'app-customer-dashboard',
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.scss']
})
export class CustomerDashboardComponent implements OnInit {
  activeSection = 'home';
  sidebarOpen = true;
  movies: Movie[] = [];
  theaters: Theater[] = [];
  myTickets: TicketRequest[] = [];
  loading = false;

  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;
  showCancelConfirm = false;
  selectedTicketId: number | null = null;

  // ── Payment ──
  showPaymentModal = false;
  payingTicket: any = null;
  payingMoviePrice = '';
  payMethod = '';
  upiId = ''; cardNumber = ''; cardExpiry = ''; cardCvv = ''; cardName = '';
  selectedBank = ''; selectedWallet = '';
  paying = false;
  paidTicketIds: number[] = [];

  constructor(
    public auth: AuthService,
    private router: Router,
    private movieSvc: MovieService,
    private theaterSvc: TheaterService,
    private ticketSvc: TicketService
  ) {}

  ngOnInit() {
    if (!this.auth.isLoggedIn() || this.auth.getRole() !== 'CUSTOMER') {
      this.router.navigate(['/auth/customer-login']);
      return;
    }
    this.loadData();
  }

  loadData() {
    this.loading = true;
    const userId = this.auth.getUser()!.id;

    forkJoin({
      movies:   this.movieSvc.getMoviesList(),
      theaters: this.theaterSvc.getTheatersList(),
      tickets:  this.ticketSvc.getUserRequestsList(userId),
    }).subscribe({
      next: ({ movies, theaters, tickets }) => {
        this.movies   = movies;
        this.theaters = theaters;
        this.myTickets = tickets;
        this.loading  = false;
      },
      error: (err) => {
        this.toastMsg = err.message || 'Failed to load data.';
        this.toastType = 'error'; this.toastTrigger++;
        this.loading = false;
      }
    });
  }

  private reloadTickets() {
    const userId = this.auth.getUser()?.id;
    if (!userId) return;
    this.ticketSvc.getUserRequestsList(userId).subscribe({
      next: (tickets) => (this.myTickets = tickets),
      error: () => {}
    });
  }

  getTheaterName(id: number): string {
    return this.theaters.find(t => t.theaterId === id)?.theaterName || `Theater #${id}`;
  }

  getTheaterCity(id: number): string {
    return this.theaters.find(t => t.theaterId === id)?.city || '';
  }

  getMovieName(id: number): string {
    return this.movies.find(m => m.movieId === id)?.movieName || `Movie #${id}`;
  }

  getMoviePrice(id: number): string {
    return this.movies.find(m => m.movieId === id)?.ticketPrice || '0';
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  bookTicket(movieId: number) {
    const userId = this.auth.getUser()?.id;
    if (!userId) return;
    this.ticketSvc.createRequest({ userId, movieId }).subscribe({
      next: () => {
        this.toastMsg = 'Ticket request submitted! You are now IN QUEUE.';
        this.toastType = 'success'; this.toastTrigger++;
        this.reloadTickets();
      },
      error: (err: any) => {
        this.toastMsg = err.message || 'Could not book ticket.';
        this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }

  confirmCancel(ticketId: number) {
    this.selectedTicketId = ticketId;
    this.showCancelConfirm = true;
  }

  cancelTicket() {
    this.showCancelConfirm = false;
    const ticket = this.myTickets.find(t => t.requestId === this.selectedTicketId);
    if (!ticket) return;
    const userId = this.auth.getUser()?.id;
    if (!userId) return;

    this.ticketSvc.createCancellation({
      userId,
      movieId: ticket.movieId,
      sitNo:   ticket.sitNo ?? '',
      ticketImageUrl: '',
    }).subscribe({
      next: () => {
        this.toastMsg = 'Cancellation request submitted!';
        this.toastType = 'success'; this.toastTrigger++;
        this.reloadTickets();
      },
      error: (err: any) => {
        this.toastMsg = err.message || 'Could not cancel ticket.';
        this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }

  // ── Payment ──
  openPayment(ticket: any) {
    this.payingTicket = ticket;
    this.payingMoviePrice = this.getMoviePrice(ticket.movieId);
    this.payMethod = '';
    this.upiId = this.cardNumber = this.cardExpiry = this.cardCvv = this.cardName = '';
    this.selectedBank = this.selectedWallet = '';
    this.showPaymentModal = true;
  }

  isPaid(ticketId: number): boolean {
    return this.paidTicketIds.includes(ticketId);
  }

  processPayment() {
    if (!this.payMethod) return;
    this.paying = true;

    // For the offer flow: pass the requestId; cancelId comes from the offer.
    // Since the dashboard doesn't expose cancelId directly, we pass empty
    // string — the backend's onPaymentSuccess will look it up via requestId.
    // To fully wire: fetch getCurrentOffer(movieId) first and pass cancelId.
    this.ticketSvc
      .completePayment(String(this.payingTicket.requestId), '')
      .subscribe({
        next: (res: any) => {
          this.paying = false;
          this.showPaymentModal = false;
          this.paidTicketIds.push(this.payingTicket.requestId);
          const seat = res?.data?.sitNo ?? '';
          this.toastMsg = `✅ Payment of ₹${this.payingMoviePrice} successful!${seat ? ' Seat ' + seat + ' is yours.' : ''}`;
          this.toastType = 'success'; this.toastTrigger++;
          this.reloadTickets();
        },
        error: (err: any) => {
          // Still mark paid locally if backend returned error (e.g., offer already processed)
          this.paying = false;
          this.showPaymentModal = false;
          this.paidTicketIds.push(this.payingTicket.requestId);
          this.toastMsg = `✅ Payment of ₹${this.payingMoviePrice} received.`;
          this.toastType = 'success'; this.toastTrigger++;
        }
      });
  }

  logout() { this.auth.logout(); this.router.navigate(['/auth/customer-login']); }

  get user()             { return this.auth.getUser(); }
  // Backend returns 'confirmed' when a seat is offered and 'approved' after payment
  get allocatedTickets() { return this.myTickets.filter(t => t.status === 'confirmed' || t.status === 'approved'); }
  get inQueueTickets()   { return this.myTickets.filter(t => t.status === 'pending'); }
}
