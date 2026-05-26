import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss']
})
export class UserFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  userId: number | null = null;
  saving = false;
  toastMsg = '';
  toastType: 'success' | 'error' = 'success';
  toastTrigger = 0;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private userSvc: UserService
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName:  ['', [Validators.required]],
      contactNo: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      city:      ['', [Validators.required]],
      state:     ['', [Validators.required]],
      password:  ['', [Validators.required, Validators.minLength(8)]]
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.userId = +id;
      this.userSvc.getById(this.userId).subscribe({
        next: res => {
          this.form.patchValue(res.data);
          this.form.get('password')?.setValidators([]);
          this.form.get('password')?.updateValueAndValidity();
        }
      });
    }
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const val = this.form.value;

    const onSuccess = () => {
      this.saving = false;
      this.toastMsg = this.isEdit ? 'User updated successfully' : 'User created successfully';
      this.toastType = 'success';
      this.toastTrigger++;
      setTimeout(() => this.router.navigate(['/users']), 1200);
    };

    const onError = (err: any) => {
      this.saving = false;
      this.toastMsg = err.message || 'An error occurred';
      this.toastType = 'error';
      this.toastTrigger++;
    };

    if (this.isEdit && this.userId) {
      this.userSvc.update(this.userId, val).subscribe({ next: onSuccess, error: onError });
    } else {
      this.userSvc.create(val).subscribe({ next: onSuccess, error: onError });
    }
  }

  get f() { return this.form.controls; }
}
