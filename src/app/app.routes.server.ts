import { RenderMode, ServerRoute } from '@angular/ssr';
import { PUZZLES } from './puzzle/puzzle-utils';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'puzzle/:date/exercise/:series',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => getExerciseRouteParams(),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];

function getExerciseRouteParams(): Record<string, string>[] {
  const params: Record<string, string>[] = [];
  for (const puzzle of PUZZLES) {
    for (const series of puzzle.series) {
      params.push({ date: puzzle.date, series: String(series.number) });
    }
  }
  return params;
}
