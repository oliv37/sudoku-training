/** A piece of the explanation, styled like the grid: start cell and eliminated digit in green, red zone in red. */
export interface ExplanationPart {
  text: string;
  style: ExplanationStyle;
}

export type ExplanationStyle =
  | 'plain'
  | 'eliminated-digit' // green badge, round like its circle in the grid
  | 'contradiction-digit' // red badge
  | 'start-cell' // green badge
  | 'red-unit' // red badge, dashed like a whole unit in the grid
  | 'red-cell'; // red badge, solid like a single cell in the grid
