import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TheaterService } from '../../../../core/services/theater.service';

@Component({
  selector: 'app-theater-form',
  templateUrl: './theater-form.component.html',
  styleUrls: ['./theater-form.component.scss']
})
export class TheaterFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  theaterId: number | null = null;
  saving = false;
  toastMsg = ''; toastType: 'success' | 'error' = 'success'; toastTrigger = 0;

  constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private router: Router, private svc: TheaterService) {}

  ngOnInit() {
    this.form = this.fb.group({
      theaterName: ['', Validators.required],
      landMark:    ['', Validators.required],
      city:        ['', Validators.required],
      state:       ['', Validators.required],
      country:     ['India', Validators.required],
      pinCode:     ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true; this.theaterId = +id;
      this.svc.getById(this.theaterId).subscribe({ next: res => this.form.patchValue(res.data) });
    }
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const val = this.form.value;
    const onSuccess = () => {
      this.saving = false;
      this.toastMsg = this.isEdit ? 'Theater updated' : 'Theater created';
      this.toastType = 'success'; this.toastTrigger++;
      setTimeout(() => this.router.navigate(['/theaters']), 1200);
    };
    const onError = (err: any) => {
      this.saving = false; this.toastMsg = err.message || 'Error';
      this.toastType = 'error'; this.toastTrigger++;
    };
    if (this.isEdit && this.theaterId) {
      this.svc.update(this.theaterId, val).subscribe({ next: onSuccess, error: onError });
    } else {
      this.svc.create(val).subscribe({ next: onSuccess, error: onError });
    }
  }

  get f() { return this.form.controls; }
}
