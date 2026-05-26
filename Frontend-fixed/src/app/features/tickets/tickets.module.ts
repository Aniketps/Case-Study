import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { TicketListComponent } from './components/ticket-list/ticket-list.component';
import { TicketFormComponent } from './components/ticket-form/ticket-form.component';

@NgModule({
  declarations: [TicketListComponent, TicketFormComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: TicketListComponent },
      { path: 'new', component: TicketFormComponent }
    ])
  ]
})
export class TicketsModule {}
