import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { ConfirmModalComponent } from './components/confirm-modal/confirm-modal.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { ToastComponent } from './components/toast/toast.component';

@NgModule({
  declarations: [
    StatusBadgeComponent,
    ConfirmModalComponent,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ToastComponent
  ],
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    StatusBadgeComponent,
    ConfirmModalComponent,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    ToastComponent
  ]
})
export class SharedModule {}
