import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TicketService } from '../../../../core/services/ticket.service';
import { MovieService } from '../../../../core/services/movie.service';
import { UserService } from '../../../../core/services/user.service';
import { Movie } from '../../../../core/models/movie.model';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-ticket-form',
  templateUrl: './ticket-form.component.html',
  styleUrls: ['./ticket-form.component.scss']
})
export class TicketFormComponent implements OnInit {
  form!: FormGroup;
  saving = false;
  movies: Movie[] = [];
  users: User[] = [];
  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;

  constructor(
    private fb: FormBuilder, private router: Router,
    private svc: TicketService, private movieSvc: MovieService, private userSvc: UserService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      userId:  [null, Validators.required],
      movieId: [null, Validators.required]
    });

    forkJoin({
      movies: this.movieSvc.getMoviesList(),
      users:  this.userSvc.getUsersList(),
    }).subscribe({
      next: ({ movies, users }) => {
        this.movies = movies;
        this.users  = users.data ?? [];
      },
      error: (err) => { this.showToast('Failed to load data: ' + err.message, 'error'); }
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const payload = {
      userId:  Number(this.form.value.userId),
      movieId: Number(this.form.value.movieId)
    };
    this.svc.createRequest(payload).subscribe({
      next: () => {
        this.saving = false;
        this.showToast('Ticket request submitted successfully', 'success');
        setTimeout(() => this.router.navigate(['/tickets']), 1200);
      },
      error: (err: any) => {
        this.saving = false;
        this.showToast(err?.message || 'Error submitting request', 'error');
      }
    });
  }

  private showToast(message: string, type: 'success' | 'error'): void {
    this.toastMsg = message; this.toastType = type; this.toastTrigger++;
  }

  get f() { return this.form.controls; }
}
