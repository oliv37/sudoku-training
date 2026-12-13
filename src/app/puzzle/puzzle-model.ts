export interface Puzzle {
  date: string;
  title: string;
  /** The series of exercises of the puzzle, by number. */
  series: PuzzleSeries[];
  /** The 81 digits of the starting grid, row by row, 0 = empty cell. */
  initDigits: string;
}

export interface PuzzleSeries {
  /** 1, 2…: the `S` of `exercises-YYYY-MM-DD-S.json`. */
  number: number;
  questionCount: number;
}
