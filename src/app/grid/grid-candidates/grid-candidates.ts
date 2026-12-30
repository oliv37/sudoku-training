import { Component, input } from '@angular/core';
import { CandidateShape } from '../grid-scene/grid-scene-model';
import { THEME } from '../grid-theme';

/** Every frame first, then for each candidate: digit, underline, strike, circle. */
@Component({
  selector: 'g[appGridCandidates]',
  templateUrl: './grid-candidates.html',
})
export class GridCandidates {
  readonly candidates = input.required<CandidateShape[]>();

  protected readonly theme = THEME;
}
