import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { Question } from '../exercise-model';
import { ExplanationPart, ExplanationStyle } from './exercise-explanation-model';

/** "If RxCy is d, there is no d' left in <unit> (e.g. column 5)." or "If RxCy is d, RxCy has no candidate left." */
export function getExplanationParts(question: Question, eliminated: number): ExplanationPart[] {
  return [
    part('If ', 'plain'),
    part(getCellName(question.startCell), 'start-cell'),
    part(' is ', 'plain'),
    part(String(eliminated), 'eliminated-digit'),
    part(', ', 'plain'),
    ...getContradictionParts(question),
    part('.', 'plain'),
  ];
}

function getContradictionParts({ redZone }: Question): ExplanationPart[] {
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
