import { RenderMode, ServerRoute } from '@angular/ssr';
import { PUZZLES } from './puzzle/puzzle-utils';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'puzzle/:date/exercise/:seriesNumber/:questionNumber',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => getQuestionRouteParams(),
  },
  {
    // The redirection to question 1.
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

function getQuestionRouteParams(): Record<string, string>[] {
  const params: Record<string, string>[] = [];
  for (const puzzle of PUZZLES) {
    for (const series of puzzle.series) {
      for (let questionNumber = 1; questionNumber <= series.questionCount; questionNumber++) {
        params.push({
          date: puzzle.date,
          seriesNumber: String(series.number),
          questionNumber: String(questionNumber),
        });
      }
    }
  }
  return params;
}
