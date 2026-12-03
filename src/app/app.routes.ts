import { Routes } from '@angular/router';
import { canMatchPuzzle } from './pages/puzzle/puzzle-guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  {
    path: 'puzzle/:date',
    canMatch: [canMatchPuzzle],
    loadComponent: () => import('./pages/puzzle/puzzle').then((m) => m.Puzzle),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
