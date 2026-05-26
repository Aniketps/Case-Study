import { Component } from '@angular/core';

@Component({
  selector: 'app-customer-history',
  template: `
    <div class="history-card">
      <h3>📋 Booking History</h3>
      <div class="empty-state">
        <div>📭</div>
        <p>No past bookings found.</p>
        <small>Your completed and cancelled bookings will appear here.</small>
      </div>
    </div>
  `,
  styles: [`
    .history-card { background: #fff; border-radius: 12px; padding: 32px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    h3 { margin: 0 0 24px; font-size: 18px; font-weight: 700; color: #1a1f2e; }
    .empty-state { text-align: center; padding: 40px; color: #aaa;
      div { font-size: 48px; margin-bottom: 12px; }
      p { font-size: 16px; margin: 0 0 8px; }
      small { font-size: 13px; }
    }
  `]
})
export class CustomerHistoryComponent {}
