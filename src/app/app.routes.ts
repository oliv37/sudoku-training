import { Routes } from '@angular/router';
import { canMatchPuzzle } from './pages/puzzle-page/puzzle-page-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home-page/home-page').then((m) => m.HomePage),
  },
  {
    path: 'puzzle/:date/exercise/:series',
    canMatch: [canMatchPuzzle],
    loadComponent: () => import('./pages/puzzle-page/puzzle-page').then((m) => m.PuzzlePage),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];
