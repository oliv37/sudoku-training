import { moveWith } from '../exercise-testing/exercise-fixtures';
import { ExplanationPart } from './exercise-explanation-model';
import { getExplanationParts } from './exercise-explanation-utils';

/** The parts as text, each styled one as [style:text]. */
function toMarkedText(parts: ExplanationPart[]): string {
  return parts.map(({ text, style }) => (style === 'plain' ? text : `[${style}:${text}]`)).join('');
}

describe('exercise explanation', () => {
  it('supposes the eliminated digit in the start cell, then empties the red unit', () => {
    const move = moveWith({
      startCell: [0, 5],
      eliminatedDigit: 8,
      redZone: { kind: 'unit', name: 'column 5', digit: 6, cells: [] },
    });
    expect(toMarkedText(getExplanationParts(move))).toBe(
      'If [start-cell:R1C6] is [eliminated-digit:8], there is no [contradiction-digit:6] left in [red-unit:column 5].',
    );
  });

  it('supposes the eliminated digit in the start cell, then empties the red cell', () => {
    const move = moveWith({
      startCell: [0, 5],
      eliminatedDigit: 8,
      redZone: { kind: 'cell', name: 'R5C9', digit: null, cells: [[4, 8]] },
    });
    expect(toMarkedText(getExplanationParts(move))).toBe(
      'If [start-cell:R1C6] is [eliminated-digit:8], [red-cell:R5C9] has no candidate left.',
    );
  });
});
