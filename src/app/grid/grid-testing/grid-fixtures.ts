import { Cell } from '../grid-model';

export function getRowCells(r: number): Cell[] {
  const cells: Cell[] = [];
  for (let c = 0; c < 9; c++) {
    cells.push([r, c]);
  }
  return cells;
}

/** `box`: 0..8, numbered row by row. */
export function getBoxCells(box: number): Cell[] {
  const firstRow = Math.floor(box / 3) * 3;
  const firstColumn = (box % 3) * 3;
  const cells: Cell[] = [];
  for (let r = firstRow; r < firstRow + 3; r++) {
    for (let c = firstColumn; c < firstColumn + 3; c++) {
      cells.push([r, c]);
    }
  }
  return cells;
}
