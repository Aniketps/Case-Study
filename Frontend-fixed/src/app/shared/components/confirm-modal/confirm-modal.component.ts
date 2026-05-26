import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  template: `
    <div class="modal-overlay" *ngIf="visible" (click)="onCancel()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="modal-icon">⚠️</div>
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <div class="modal-actions">
          <button class="btn-cancel" (click)="onCancel()">Cancel</button>
          <button class="btn-confirm" (click)="onConfirm()">{{ confirmLabel }}</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.45);
      display: flex; align-items: center; justify-content: center; z-index: 999;
    }
    .modal-box {
      background: #fff; border-radius: 12px; padding: 32px 28px;
      width: 380px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }
    .modal-icon { font-size: 36px; margin-bottom: 12px; }
    h3 { margin: 0 0 8px; font-size: 18px; color: #1a1f2e; }
    p { margin: 0 0 24px; color: #666; font-size: 14px; }
    .modal-actions { display: flex; gap: 12px; justify-content: center; }
    button { padding: 10px 24px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; border: none; }
    .btn-cancel { background: #f0f2f5; color: #555; }
    .btn-confirm { background: #e94560; color: #fff; }
    .btn-cancel:hover { background: #e0e0e0; }
    .btn-confirm:hover { background: #c73652; }
  `]
})
export class ConfirmModalComponent {
  @Input() visible = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure?';
  @Input() confirmLabel = 'Delete';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm() { this.confirmed.emit(); }
  onCancel() { this.cancelled.emit(); }
}
