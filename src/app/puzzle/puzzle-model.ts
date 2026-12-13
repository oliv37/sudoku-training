export interface Puzzle {
  date: string;
  title: string;
  /** The series of exercises of the puzzle, in order: [1], [1, 2]. */
  series: number[];
  /** Of the first series. */
  moveCount: number;
  /** The 81 digits of the starting grid, row by row, 0 = empty cell: "001200009…". */
  initDigits: string;
}
