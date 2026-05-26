import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { UsersListComponent } from './components/user-list/user-list.component';
import { UserFormComponent } from './components/user-form/user-form.component';

@NgModule({
  declarations: [UsersListComponent, UserFormComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: UsersListComponent },
      { path: 'new', component: UserFormComponent },
      { path: 'edit/:id', component: UserFormComponent }
    ])
  ]
})
export class UsersModule {}
