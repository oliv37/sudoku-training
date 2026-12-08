import { Component, computed, input } from '@angular/core';
import { GRID_SIZE, VIEW_BOX } from '../grid/geometry/grid-coordinates';
import { gridSceneOf } from '../grid/geometry/grid-scene';
import { THEME, TONE_BACKGROUNDS, toneColor } from '../grid/grid-theme';
import { BoardDrawing } from '../grid/grid-model';
import { arrowsSceneOf } from '../grid/grid-arrows/geometry/grid-arrows-scene';
import { GridLines } from '../grid/grid-lines/grid-lines';
import { GridZoneBackgrounds } from '../grid/grid-zone-backgrounds/grid-zone-backgrounds';
import { GridZoneOutlines } from '../grid/grid-zone-outlines/grid-zone-outlines';
import { GridDigits } from '../grid/grid-digits/grid-digits';
import { GridCandidates } from '../grid/grid-candidates/grid-candidates';
import { GridArrows } from '../grid/grid-arrows/grid-arrows';

let nextId = 0;

/**
 * Declarative SVG rendering of a sudoku board: grid, zones, digits, candidates and their marks,
 * arrows. Knows nothing about exercises: callers map their data to a `BoardDrawing`.
 */
@Component({
  selector: 'app-board',
  host: { class: 'block' },
  imports: [
    GridZoneBackgrounds,
    GridLines,
    GridZoneOutlines,
    GridDigits,
    GridCandidates,
    GridArrows,
  ],
  templateUrl: './board.html',
})
export class Board {
  /** What the board draws. */
  readonly drawing = input.required<BoardDrawing>();
  /** Accessible description of the grid (role="img"). */
  readonly label = input('Sudoku grid');

  protected readonly theme = THEME;
  protected readonly viewBox = VIEW_BOX;
  protected readonly gridSize = GRID_SIZE;
  protected readonly hatchId = `hatch-${nextId++}`;
  protected readonly hatchUrl = `url(#${this.hatchId})`;
  /** The hatch pattern of the 'red-hatched' zones. */
  protected readonly hatchBackground = TONE_BACKGROUNDS.red;
  protected readonly hatchLine = toneColor('red');

  /** Grid, zones, digits, and candidates with their marks. */
  protected readonly boardScene = computed(() => gridSceneOf(this.drawing()));
  protected readonly arrowsScene = computed(() => arrowsSceneOf(this.drawing()));
}
