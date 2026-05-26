import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-customer-profile',
  template: `
    <div class="profile-card">
      <div class="profile-avatar">{{ user?.name?.[0] }}</div>
      <h2>{{ user?.name }}</h2>
      <p class="role-tag">Customer</p>
      <div class="profile-details">
        <div class="detail-row"><span class="label">📱 Phone</span><span>{{ user?.contactNo }}</span></div>
        <div class="detail-row"><span class="label">🏙️ City</span><span>{{ user?.city }}</span></div>
        <div class="detail-row"><span class="label">🆔 User ID</span><span>#{{ user?.id }}</span></div>
      </div>
    </div>
  `,
  styles: [`
    .profile-card { background: #fff; border-radius: 16px; padding: 40px; max-width: 480px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06); text-align: center; }
    .profile-avatar { width: 80px; height: 80px; border-radius: 50%; background: #e94560;
      color: #fff; font-size: 32px; font-weight: 700; display: flex; align-items: center;
      justify-content: center; margin: 0 auto 16px; }
    h2 { margin: 0 0 6px; font-size: 22px; font-weight: 700; color: #1a1f2e; }
    .role-tag { display: inline-block; background: #e3f2fd; color: #1565c0; padding: 3px 12px;
      border-radius: 20px; font-size: 12px; font-weight: 600; margin-bottom: 24px; }
    .profile-details { text-align: left; border-top: 1px solid #f0f0f0; padding-top: 20px; display: flex; flex-direction: column; gap: 14px; }
    .detail-row { display: flex; justify-content: space-between; font-size: 14px; color: #333; }
    .label { color: #888; font-weight: 600; }
  `]
})
export class CustomerProfileComponent {
  constructor(public auth: AuthService) {}
  get user() { return this.auth.getUser(); }
}
