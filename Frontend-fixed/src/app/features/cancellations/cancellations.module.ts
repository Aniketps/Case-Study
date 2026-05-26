import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CancellationListComponent } from './components/cancellation-list/cancellation-list.component';
import { CancellationFormComponent } from './components/cancellation-form/cancellation-form.component';

@NgModule({
  declarations: [CancellationListComponent, CancellationFormComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: CancellationListComponent },
      { path: 'new', component: CancellationFormComponent }
    ])
  ]
})
export class CancellationsModule {}
