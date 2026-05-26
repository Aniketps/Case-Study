import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomerDashboardComponent } from './customer-dashboard.component';
import { CustomerProfileComponent } from './profile/customer-profile.component';
import { CustomerHistoryComponent } from './history/customer-history.component';
import { CustomerSupportComponent } from './support/customer-support.component';

@NgModule({
  declarations: [
    CustomerDashboardComponent,
    CustomerProfileComponent,
    CustomerHistoryComponent,
    CustomerSupportComponent
  ],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: CustomerDashboardComponent }
    ])
  ]
})
export class CustomerDashboardModule {}
