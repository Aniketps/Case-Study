import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { TheaterListComponent } from './components/theater-list/theater-list.component';
import { TheaterFormComponent } from './components/theater-form/theater-form.component';

@NgModule({
  declarations: [TheaterListComponent, TheaterFormComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: TheaterListComponent },
      { path: 'new', component: TheaterFormComponent },
      { path: 'edit/:id', component: TheaterFormComponent }
    ])
  ]
})
export class TheatersModule {}
