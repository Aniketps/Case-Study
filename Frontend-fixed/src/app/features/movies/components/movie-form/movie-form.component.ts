import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService } from '../../../../core/services/movie.service';
import { TheaterService } from '../../../../core/services/theater.service';
import { Theater } from '../../../../core/models/theater.model';

@Component({
  selector: 'app-movie-form',
  templateUrl: './movie-form.component.html',
  styleUrls: ['./movie-form.component.scss']
})
export class MovieFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  movieId: number | null = null;
  saving = false;
  theaters: Theater[] = [];
  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;

  constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private router: Router, private svc: MovieService, private theaterSvc: TheaterService) {}

  ngOnInit() {
    this.theaters = this.theaterSvc.getTheatersList();
    this.form = this.fb.group({
      movieName:      ['', Validators.required],
      movieDate:      ['', Validators.required],
      ticketPrice:    ['', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      posterUrl:      [''],
      dateOfCreation: [new Date().toISOString()],
      theaterId:      ['', Validators.required]
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.movieId = +id;
      this.svc.getById(this.movieId).subscribe({
        next: res => {
          const m = res.data;
          const fmt = (d: string) => d ? d.substring(0, 16) : '';
          this.form.patchValue({ ...m, movieDate: fmt(m.movieDate), dateOfCreation: fmt(m.dateOfCreation) });
        }
      });
    }
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const val = { ...this.form.value, theaterId: +this.form.value.theaterId };
    if (val.movieDate && !val.movieDate.endsWith('Z')) val.movieDate = new Date(val.movieDate).toISOString();
    if (val.dateOfCreation && !val.dateOfCreation.endsWith('Z')) val.dateOfCreation = new Date(val.dateOfCreation).toISOString();

    const onSuccess = () => {
      this.saving = false;
      this.toastMsg = this.isEdit ? 'Movie updated' : 'Movie created';
      this.toastType = 'success'; this.toastTrigger++;
      setTimeout(() => this.router.navigate(['/movies']), 1200);
    };
    const onError = (err: any) => {
      this.saving = false; this.toastMsg = err.message || 'Error';
      this.toastType = 'error'; this.toastTrigger++;
    };
    if (this.isEdit && this.movieId) {
      this.svc.update(this.movieId, val).subscribe({ next: onSuccess, error: onError });
    } else {
      this.svc.create(val).subscribe({ next: onSuccess, error: onError });
    }
  }

  get f() { return this.form.controls; }
}
