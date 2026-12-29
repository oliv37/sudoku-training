import { Routes } from '@angular/router';
import { canMatchExercise } from './pages/exercise-page/exercise-page-guard';
import { resolveExercisePageTitle } from './pages/exercise-page/exercise-page-title';

export const routes: Routes = [
  {
    path: '',
    title: 'Sudoku Training',
    loadComponent: () => import('./pages/home-page/home-page').then((m) => m.HomePage),
  },
  {
    path: 'puzzle/:date/exercise/:seriesNumber',
    pathMatch: 'full',
    redirectTo: 'puzzle/:date/exercise/:seriesNumber/1',
  },
  {
    path: 'puzzle/:date/exercise/:seriesNumber/:questionNumber',
    canMatch: [canMatchExercise],
    title: resolveExercisePageTitle,
    loadComponent: () => import('./pages/exercise-page/exercise-page').then((m) => m.ExercisePage),
  },
  {
    path: '**',
    title: 'Page not found · Sudoku Training',
    loadComponent: () =>
      import('./pages/not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
