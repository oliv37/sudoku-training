import { RenderMode, ServerRoute } from '@angular/ssr';
import { PUZZLE_SUMMARIES } from './puzzle/puzzle-summary/puzzle-summary-utils';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'puzzle/:date',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      PUZZLE_SUMMARIES.map((puzzleSummary) => ({ date: puzzleSummary.date })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
