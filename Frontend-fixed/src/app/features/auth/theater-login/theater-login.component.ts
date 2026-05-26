import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-theater-login',
  templateUrl: './theater-login.component.html',
  styleUrls: ['./theater-login.component.scss']
})
export class TheaterLoginComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error = '';
  showPassword = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.router.navigate([this.auth.getRole() === 'THEATER' ? '/theater-dashboard' : '/customer-dashboard']);
    }
    this.form = this.fb.group({
      username: ['pvr@theater.com', [Validators.required, Validators.email]],
      password: ['Theater@123', Validators.required]
    });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    this.auth.theaterLogin(this.form.value.username, this.form.value.password).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/theater-dashboard']); },
      error: (err) => { this.loading = false; this.error = err.message; }
    });
  }

  get f() { return this.form.controls; }
}
