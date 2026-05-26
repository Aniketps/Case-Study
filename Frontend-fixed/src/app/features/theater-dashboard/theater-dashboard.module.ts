import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/guards/auth.guard';
import { TheaterDashboardComponent } from './theater-dashboard.component';

@NgModule({
  declarations: [TheaterDashboardComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      {
        path: '',
        component: TheaterDashboardComponent,
        canActivate: [AuthGuard],
        data: { role: 'THEATER' }
      }
    ])
  ]
})
export class TheaterDashboardModule {}
