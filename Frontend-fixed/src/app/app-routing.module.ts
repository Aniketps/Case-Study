import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'auth/customer-login', pathMatch: 'full' },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'customer-dashboard',
    loadChildren: () => import('./features/customer-dashboard/customer-dashboard.module').then(m => m.CustomerDashboardModule),
    canActivate: [AuthGuard], data: { role: 'CUSTOMER' }
  },
  {
    path: 'theater-dashboard',
    loadChildren: () => import('./features/theater-dashboard/theater-dashboard.module').then(m => m.TheaterDashboardModule),
    canActivate: [AuthGuard], data: { role: 'THEATER' }
  },
  // Admin panel routes (original)
  {
    path: 'admin',
    loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  { path: '**', redirectTo: 'auth/customer-login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
