import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-customer-login',
  templateUrl: './customer-login.component.html',
  styleUrls: ['./customer-login.component.scss']
})
export class CustomerLoginComponent implements OnInit {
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
      contactNo: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      password:  ['', Validators.required]
    });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading = true; this.error = '';
    
    this.auth.customerLogin(this.form.value.contactNo, this.form.value.password).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/customer-dashboard']); },
      error: (err) => { 
        console.log(err);
        this.loading = false; 
        this.error = err.message; 
      }
    });
  }

  get f() { return this.form.controls; }
}
