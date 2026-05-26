import { Component, Input, OnChanges } from '@angular/core';

@Component({
  selector: 'app-toast',
  template: `
    <div class="toast" *ngIf="visible" [ngClass]="'toast-' + type">
      <span class="toast-icon">{{ icon }}</span>
      <span>{{ message }}</span>
    </div>
  `,
  styles: [`
    .toast {
      position: fixed; bottom: 28px; right: 28px;
      padding: 14px 20px; border-radius: 10px; color: #fff;
      font-size: 14px; font-weight: 500;
      display: flex; align-items: center; gap: 10px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      z-index: 9999; animation: slideIn 0.3s ease;
    }
    @keyframes slideIn { from { transform: translateX(100px); opacity: 0; } to { transform: none; opacity: 1; } }
    .toast-success { background: #28a745; }
    .toast-error { background: #dc3545; }
    .toast-info { background: #17a2b8; }
    .toast-icon { font-size: 18px; }
  `]
})
export class ToastComponent implements OnChanges {
  @Input() message = '';
  @Input() type: 'success' | 'error' | 'info' = 'success';
  @Input() trigger = 0;

  visible = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  get icon(): string {
    return this.type === 'success' ? '✅' : this.type === 'error' ? '❌' : 'ℹ️';
  }

  ngOnChanges() {
    if (this.message) {
      this.visible = true;
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => { this.visible = false; }, 3000);
    }
  }
}
