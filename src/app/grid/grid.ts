import { Component, computed, input } from '@angular/core';
import { GRID_SIZE, VIEW_BOX } from './grid-coordinates/grid-coordinates-utils';
import { toGridScene } from './grid-scene/grid-scene-utils';
import { THEME, TONE_BACKGROUND_COLORS, TONE_COLORS } from './grid-theme';
import { GridDrawing } from './grid-model';
import { toArrowsScene } from './grid-arrows/geometry/grid-arrows-scene-utils';
import { GridLines } from './grid-lines/grid-lines';
import { GridZoneBackgrounds } from './grid-zone-backgrounds/grid-zone-backgrounds';
import { GridZoneOutlines } from './grid-zone-outlines/grid-zone-outlines';
import { GridDigits } from './grid-digits/grid-digits';
import { GridCandidates } from './grid-candidates/grid-candidates';
import { GridArrows } from './grid-arrows/grid-arrows';

let nextHatchId = 0;

/**
 * Declarative SVG rendering of a sudoku grid: lines, zones, digits, candidates and their marks,
 * arrows. Knows nothing about exercises: callers map their data to a `GridDrawing`.
 */
@Component({
  selector: 'app-grid',
  host: { class: 'block' },
  imports: [
    GridZoneBackgrounds,
    GridLines,
    GridZoneOutlines,
    GridDigits,
    GridCandidates,
    GridArrows,
  ],
  templateUrl: './grid.html',
})
export class Grid {
  /** What the grid draws. */
  readonly drawing = input.required<GridDrawing>();
  /** Accessible description of the grid (role="img"). */
  readonly label = input('Sudoku grid');

  protected readonly theme = THEME;
  protected readonly viewBox = VIEW_BOX;
  protected readonly gridSize = GRID_SIZE;
  protected readonly hatchId = `hatch-${nextHatchId++}`;
  protected readonly hatchUrl = `url(#${this.hatchId})`;
  /** The hatch pattern of the 'red-hatched' zones. */
  protected readonly hatchBackgroundColor = TONE_BACKGROUND_COLORS.red;
  protected readonly hatchLineColor = TONE_COLORS.red;

  /** Lines, zones, digits, and candidates with their marks. */
  protected readonly gridScene = computed(() => toGridScene(this.drawing()));
  protected readonly arrowsScene = computed(() => toArrowsScene(this.drawing()));
}
