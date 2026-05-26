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
  selector: 'app-cancellation-form',
  templateUrl: './cancellation-form.component.html',
  styleUrls: ['./cancellation-form.component.scss']
})
export class CancellationFormComponent implements OnInit {
  form!: FormGroup;
  saving = false;
  movies: Movie[] = [];
  users: User[] = [];
  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;

  constructor(
    private fb: FormBuilder, private router: Router,
    private svc: TicketService, private movieSvc: MovieService, private userSvc: UserService
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      userId:         ['', Validators.required],
      movieId:        ['', Validators.required],
      sitNo:          ['', [Validators.required, Validators.pattern(/^[A-Z]\d{1,2}$/)]],
      ticketImageUrl: ['']
    });

    forkJoin({
      movies: this.movieSvc.getMoviesList(),
      users:  this.userSvc.getUsersList(),
    }).subscribe({
      next: ({ movies, users }) => {
        this.movies = movies;
        this.users  = users.data ?? [];
      },
      error: () => {}
    });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const val = {
      userId:         +this.form.value.userId,
      movieId:        +this.form.value.movieId,
      sitNo:          this.form.value.sitNo,
      ticketImageUrl: this.form.value.ticketImageUrl || ''
    };
    this.svc.createCancellation(val).subscribe({
      next: () => {
        this.saving = false;
        this.toastMsg = 'Cancellation request submitted successfully';
        this.toastType = 'success'; this.toastTrigger++;
        setTimeout(() => this.router.navigate(['/cancellations']), 1200);
      },
      error: (err: any) => {
        this.saving = false;
        this.toastMsg = err.message || 'Error submitting cancellation';
        this.toastType = 'error'; this.toastTrigger++;
      }
    });
  }

  get f() { return this.form.controls; }
}
