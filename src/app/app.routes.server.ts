import { RenderMode, ServerRoute } from '@angular/ssr';
import { PUZZLES } from './puzzle/puzzle-utils';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'puzzle/:date',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => PUZZLES.map((puzzle) => ({ date: puzzle.date })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
