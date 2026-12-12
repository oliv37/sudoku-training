import { Cell, CellDigit } from '../grid-model';

/** "R2C6" from internal [1, 5]. */
export function getCellName([r, c]: Cell): string {
  return `R${r + 1}C${c + 1}`;
}

/** "r,c" (0..8). */
export function getCellKey([r, c]: Cell): string {
  return `${r},${c}`;
}

/** "r,c,digit". */
export function getCandidateKey([r, c, digit]: CellDigit): string {
  return `${r},${c},${digit}`;
}
