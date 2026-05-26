import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <div class="page-header">
      <div class="header-left">
        <h1>{{ title }}</h1>
        <p *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      <button *ngIf="actionLabel" class="btn-primary" (click)="actionClicked.emit()">
        <span>+</span> {{ actionLabel }}
      </button>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 24px;
    }
    h1 { margin: 0 0 4px; font-size: 24px; font-weight: 700; color: #1a1f2e; }
    p { margin: 0; color: #888; font-size: 14px; }
    .btn-primary {
      background: #e94560; color: #fff; border: none; border-radius: 8px;
      padding: 10px 20px; font-size: 14px; font-weight: 600; cursor: pointer;
      display: flex; align-items: center; gap: 6px;
      transition: background 0.2s;
      &:hover { background: #c73652; }
    }
  `]
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() actionLabel = '';
  @Output() actionClicked = new EventEmitter<void>();
}
