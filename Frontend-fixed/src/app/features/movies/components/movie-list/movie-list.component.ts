import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MovieService } from '../../../../core/services/movie.service';
import { TheaterService } from '../../../../core/services/theater.service';
import { Movie } from '../../../../core/models/movie.model';
import { Theater } from '../../../../core/models/theater.model';

@Component({
  selector: 'app-movie-list',
  templateUrl: './movie-list.component.html',
  styleUrls: ['./movie-list.component.scss']
})
export class MovieListComponent implements OnInit {
  movies: Movie[] = [];
  theaters: Theater[] = [];
  loading = true;
  searchTerm = '';
  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;
  showConfirm = false; selectedId: number | null = null;

  constructor(private svc: MovieService, private theaterSvc: TheaterService, public router: Router) {}

  ngOnInit() {
    forkJoin({
      movies:   this.svc.getMoviesList(),
      theaters: this.theaterSvc.getTheatersList(),
    }).subscribe({
      next: ({ movies, theaters }) => {
        this.movies   = movies;
        this.theaters = theaters;
        this.loading  = false;
      },
      error: () => { this.loading = false; }
    });
  }

  getTheaterName(id: number): string {
    return this.theaters.find(t => t.theaterId === id)?.theaterName || `Theater #${id}`;
  }

  get filtered(): Movie[] {
    if (!this.searchTerm) return this.movies;
    const t = this.searchTerm.toLowerCase();
    return this.movies.filter(m =>
      m.movieName.toLowerCase().includes(t) ||
      this.getTheaterName(m.theaterId).toLowerCase().includes(t)
    );
  }

  confirmDelete(id: number) { this.selectedId = id; this.showConfirm = true; }

  onDeleteConfirmed() {
    if (this.selectedId == null) return;
    this.svc.delete(this.selectedId).subscribe({
      next: () => {
        this.showConfirm = false;
        this.toastMsg = 'Movie deleted'; this.toastType = 'success'; this.toastTrigger++;
        this.svc.getMoviesList().subscribe(m => this.movies = m);
      },
      error: (err: any) => {
        this.showConfirm = false;
        this.toastMsg = err.message || 'Error deleting'; this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }
}
