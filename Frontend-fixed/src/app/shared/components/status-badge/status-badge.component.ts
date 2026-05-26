import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [ngClass]="statusClass">{{ status }}</span>`,
  styles: [`
    .badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.4px;
      text-transform: uppercase;
    }
    .badge-success  { background: #d4edda; color: #155724; }
    .badge-warning  { background: #fff3cd; color: #856404; }
    .badge-danger   { background: #f8d7da; color: #721c24; }
    .badge-info     { background: #cce5ff; color: #004085; }
    .badge-muted    { background: #e2e3e5; color: #383d41; }
  `]
})
export class StatusBadgeComponent {
  @Input() status = '';

  get statusClass(): string {
    const s = (this.status ?? '').toLowerCase();
    // Request queue statuses (backend: pending, confirmed, approved, expired, cancelled)
    if (s === 'approved' || s === 'confirmed') return 'badge-success';
    if (s === 'pending')                       return 'badge-warning';
    if (s === 'expired' || s === 'cancelled' || s === 'canceled') return 'badge-danger';
    if (s === 'rejected')                      return 'badge-danger';
    // User roles
    if (s === 'admin')                         return 'badge-info';
    if (s === 'user')                          return 'badge-muted';
    return 'badge-muted';
  }
}
