import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { Move } from '../exercise-model';
import { ExplanationPart, ExplanationStyle } from './exercise-explanation-model';

/** "If RxCy is d, there is no d' left in <unit> (e.g. column 5)." or "If RxCy is d, RxCy has no candidate left." */
export function getExplanationParts(move: Move, eliminated: number): ExplanationPart[] {
  return [
    part('If ', 'plain'),
    part(getCellName(move.startCell), 'start-cell'),
    part(' is ', 'plain'),
    part(String(eliminated), 'eliminated-digit'),
    part(', ', 'plain'),
    ...getContradictionParts(move),
    part('.', 'plain'),
  ];
}

function getContradictionParts({ redZone }: Move): ExplanationPart[] {
  if (redZone.kind === 'cell') {
    return [part(redZone.name, 'red-cell'), part(' has no candidate left', 'plain')];
  }
  return [
    part('there is no ', 'plain'),
    part(String(redZone.digit), 'contradiction-digit'),
    part(' left in ', 'plain'),
    part(redZone.name, 'red-unit'),
  ];
}

function part(text: string, style: ExplanationStyle): ExplanationPart {
  return { text, style };
}
