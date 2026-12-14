export interface Puzzle {
  date: string;
  title: string;
  /** Its latest folder (`vX_Y`, X = format): a new version is a new folder, files are never changed. */
  version: string;
  series: PuzzleSeries[];
  /** The 81 digits of the starting grid, row by row, 0 = empty cell. */
  initDigits: string;
}

export interface PuzzleSeries {
  /** 1, 2…: the `S` of `exercises-YYYY-MM-DD-S.json`. */
  number: number;
  questionCount: number;
}
