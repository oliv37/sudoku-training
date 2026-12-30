import { RenderMode, ServerRoute } from '@angular/ssr';
import { PUZZLES } from './puzzle/puzzle-utils';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'puzzle/:date/exercise/:seriesNumber/:moveNumber',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => getMoveRouteParams(),
  },
  {
    // The redirection to move 1.
    path: 'puzzle/:date/exercise/:seriesNumber',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => getSeriesRouteParams(),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];

function getSeriesRouteParams(): Record<string, string>[] {
  const params: Record<string, string>[] = [];
  for (const puzzle of PUZZLES) {
    for (const series of puzzle.series) {
      params.push({ date: puzzle.date, seriesNumber: String(series.number) });
    }
  }
  return params;
}

function getMoveRouteParams(): Record<string, string>[] {
  const params: Record<string, string>[] = [];
  for (const puzzle of PUZZLES) {
    for (const series of puzzle.series) {
      for (let moveNumber = 1; moveNumber <= series.moveCount; moveNumber++) {
        params.push({
          date: puzzle.date,
          seriesNumber: String(series.number),
          moveNumber: String(moveNumber),
        });
      }
    }
  }
  return params;
}
