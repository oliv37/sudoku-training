export interface Puzzle {
  date: string;
  title: string;
  /** The series of exercises of the puzzle, by number. */
  series: PuzzleSeries[];
  /** The 81 digits of the starting grid, row by row, 0 = empty cell: "001200009…". */
  initDigits: string;
}

export interface PuzzleSeries {
  /** 1, 2…: the `N` of `exercises-YYYY-MM-DD-N.json`. */
  number: number;
  questionCount: number;
}
