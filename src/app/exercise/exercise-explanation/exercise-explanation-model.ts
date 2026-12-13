/** A piece of the explanation, styled like the question: start cell in green, red zone in red. */
export interface ExplanationPart {
  text: string;
  style: ExplanationStyle;
}

export type ExplanationStyle =
  | 'plain'
  | 'strong' // a digit
  | 'start-cell' // green badge
  | 'red-unit' // red badge, dashed like a whole unit in the grid
  | 'red-cell'; // red badge, solid like a single cell in the grid
