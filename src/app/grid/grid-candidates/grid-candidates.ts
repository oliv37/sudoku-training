import { Component, input } from '@angular/core';
import { CandidateShape } from '../grid-scene/grid-scene-model';
import { THEME } from '../grid-theme';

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
