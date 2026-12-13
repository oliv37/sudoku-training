import { Routes } from '@angular/router';
import { canMatchExercise } from './pages/exercise-page/exercise-page-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home-page/home-page').then((m) => m.HomePage),
  },
  {
    path: 'puzzle/:date/exercise/:series',
    canMatch: [canMatchExercise],
    loadComponent: () => import('./pages/exercise-page/exercise-page').then((m) => m.ExercisePage),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
