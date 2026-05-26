import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MovieListComponent } from './components/movie-list/movie-list.component';
import { MovieFormComponent } from './components/movie-form/movie-form.component';

@NgModule({
  declarations: [MovieListComponent, MovieFormComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: MovieListComponent },
      { path: 'new', component: MovieFormComponent },
      { path: 'edit/:id', component: MovieFormComponent }
    ])
  ]
})
export class MoviesModule {}
