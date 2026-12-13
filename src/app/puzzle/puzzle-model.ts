export interface Puzzle {
  date: string;
  title: string;
  moveCount: number;
  /** The 81 digits of the starting grid, row by row, 0 = empty cell: "001200009…". */
  initDigits: string;
}
