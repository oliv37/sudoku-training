export interface PuzzleSummary {
  date: string;
  title: string;
  moveCount: number;
  /** The 81 digits of the first move, row by row, 0 = empty cell: "070000540…". */
  initDigits: string;
}
