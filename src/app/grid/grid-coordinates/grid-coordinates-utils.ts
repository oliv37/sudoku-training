/** Same measures as `renderCard`, with the grid origin at (0, 0) instead of (GX, GY). */
import { Cell, CellDigit } from '../grid-model';
import { Point, Rect } from './grid-coordinates-model';

/** Not a setting: every measure (candidates, text, lines, arrows) is for a 96-unit cell. */
export const CELL_SIZE = 96;
export const GRID_SIZE = 9 * CELL_SIZE;
/** Margin around the grid so the thick outer lines (7 units) are not clipped. */
const MARGIN = 4;
export const VIEW_BOX = `${-MARGIN} ${-MARGIN} ${GRID_SIZE + 2 * MARGIN} ${GRID_SIZE + 2 * MARGIN}`;

/** Candidates 3 × 3 in their cell: centre of candidate 1, then spacing between neighbours. */
const FIRST_CANDIDATE_X = 20;
const FIRST_CANDIDATE_Y = 21;
const CANDIDATE_SPACING_X = 28;
const CANDIDATE_SPACING_Y = 27;

export function getColumnLeft(c: number): number {
  return c * CELL_SIZE;
}

export function getRowTop(r: number): number {
  return r * CELL_SIZE;
}

export function getCellCenter([r, c]: Cell): Point {
  return [getColumnLeft(c) + CELL_SIZE / 2, getRowTop(r) + CELL_SIZE / 2];
}

export function getCandidateCenter([r, c, digit]: CellDigit): Point {
  const columnInCell = (digit - 1) % 3;
  const rowInCell = Math.floor((digit - 1) / 3);
  const x = getColumnLeft(c) + FIRST_CANDIDATE_X + columnInCell * CANDIDATE_SPACING_X;
  const y = getRowTop(r) + FIRST_CANDIDATE_Y + rowInCell * CANDIDATE_SPACING_Y;
  return [x, y];
}

/** Shrunk by `inset` on each side. */
export function getBoundingRect(cells: Cell[], inset = 0): Rect {
  const rows = cells.map(([r]) => r);
  const columns = cells.map(([, c]) => c);
  const firstRow = Math.min(...rows);
  const lastRow = Math.max(...rows);
  const firstColumn = Math.min(...columns);
  const lastColumn = Math.max(...columns);
  const rowCount = lastRow - firstRow + 1;
  const columnCount = lastColumn - firstColumn + 1;
  return {
    x: getColumnLeft(firstColumn) + inset,
    y: getRowTop(firstRow) + inset,
    width: columnCount * CELL_SIZE - 2 * inset,
    height: rowCount * CELL_SIZE - 2 * inset,
  };
}
