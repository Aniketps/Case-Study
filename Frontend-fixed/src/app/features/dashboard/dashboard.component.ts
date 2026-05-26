import { Component, OnInit } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { TheaterService } from '../../core/services/theater.service';
import { MovieService } from '../../core/services/movie.service';
import { TicketService } from '../../core/services/ticket.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  stats = {
    users: 0,
    theaters: 0,
    movies: 0,
    requests: 0,
    allocations: 0,
    cancellations: 0
  };

  recentRequests: any[] = [];
  recentCancellations: any[] = [];

  constructor(
    private userSvc: UserService,
    private theaterSvc: TheaterService,
    private movieSvc: MovieService,
    private ticketSvc: TicketService
  ) { }

  ngOnInit(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {

    this.userSvc.getUsersList().subscribe({
      next: (res: any) => {
        const users = res?.data ?? res;

        const values = Object.values(users || {}) as any[];

        this.stats.users = Array.isArray(users)
          ? users.length
          : Array.isArray(values[0])
            ? values[0].length
            : 0;
      },
      error: (err) => console.error(err)
    });

    // ✅ THEATERS
    this.theaterSvc.getTheatersList().subscribe({
      next: (res: any) => {
        const theaters = res?.data ?? res;
        this.stats.theaters = Array.isArray(theaters) ? theaters.length : 0;
      },
      error: (err) => console.error(err)
    });

    // ✅ MOVIES
    this.movieSvc.getMoviesList().subscribe({
      next: (res: any) => {
        const movies = res?.data ?? res;
        this.stats.movies = Array.isArray(movies) ? movies.length : 0;
      },
      error: (err) => console.error(err)
    });

    // ✅ IMPORTANT: replace with actual logged-in user ID
    const userId = 1;

    // ✅ REQUESTS (direct array ✅ no res.data)
    this.ticketSvc.getUserRequestsList(userId).subscribe({
      next: (reqs: any[]) => {

        this.stats.requests = reqs.length;

        this.stats.allocations =
          reqs.filter(r => r.status === 'ALLOCATED').length;

        this.recentRequests =
          reqs.slice(-5).reverse();
      },
      error: (err) => console.error(err)
    });

    // ✅ CANCELLATIONS (direct array ✅ no res.data)
    this.ticketSvc.getUserCancellationsList(userId).subscribe({
      next: (cancels: any[]) => {

        this.stats.cancellations = cancels.length;

        this.recentCancellations =
          cancels.slice(-3).reverse();
      },
      error: (err) => console.error(err)
    });
  }
}