import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRole = route.data['role'];
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/customer-login']);
      return false;
    }
    if (expectedRole && this.auth.getRole() !== expectedRole) {
      if (this.auth.getRole() === 'CUSTOMER') this.router.navigate(['/customer-dashboard']);
      else this.router.navigate(['/theater-dashboard']);
      return false;
    }
    return true;
  }
}
