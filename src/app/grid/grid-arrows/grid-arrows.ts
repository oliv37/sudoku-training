import { Component, input } from '@angular/core';
import { THEME } from '../../board/board-theme';
import { ArrowShape, BadgeShape } from './geometry/grid-arrows-scene-model';

/** Arrows, then their badges on top of everything. */
@Component({
  selector: 'g[appGridArrows]',
  templateUrl: './grid-arrows.html',
})
export class GridArrows {
  readonly arrows = input.required<ArrowShape[]>();
  readonly badges = input.required<BadgeShape[]>();

  protected readonly theme = THEME;
}
