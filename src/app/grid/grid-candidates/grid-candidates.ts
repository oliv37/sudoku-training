import { Component, input } from '@angular/core';
import { CandidateShape } from '../../board/geometry/board-scene-model';
import { THEME } from '../../board/board-theme';

/**
 * Candidates (small digits) of the empty cells, each with its marks: frame (under the digit),
 * underline, strike, then circle.
 */
@Component({
  selector: 'g[appGridCandidates]',
  templateUrl: './grid-candidates.html',
})
export class GridCandidates {
  readonly candidates = input.required<CandidateShape[]>();

  protected readonly theme = THEME;
}
