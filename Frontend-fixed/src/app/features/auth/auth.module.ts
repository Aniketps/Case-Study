import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomerLoginComponent } from './customer-login/customer-login.component';
import { CustomerRegisterComponent } from './customer-register/customer-register.component';
import { TheaterLoginComponent } from './theater-login/theater-login.component';

@NgModule({
  declarations: [CustomerLoginComponent, CustomerRegisterComponent, TheaterLoginComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: 'customer-login', component: CustomerLoginComponent },
      { path: 'customer-register', component: CustomerRegisterComponent },
      { path: 'theater-login', component: TheaterLoginComponent },
      { path: '', redirectTo: 'customer-login', pathMatch: 'full' }
    ])
  ]
})
export class AuthModule {}
