/** [x, y] in SVG user units. */
export type Point = [number, number];

/** In SVG user units (a cell is 96 wide). */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
