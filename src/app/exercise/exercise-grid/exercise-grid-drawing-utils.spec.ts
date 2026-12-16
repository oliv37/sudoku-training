import exerciseFile from '../../../../public/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
import {
  GridDrawing,
  Cell,
  CellDigit,
  DrawnArrow,
  DrawnCandidate,
  DrawnZone,
} from '../../grid/grid-model';
import { getCellName } from '../../grid/grid-cells/grid-cells-utils';
import { getRowCells } from '../../grid/grid-testing/grid-fixtures';
import { getLastStepNumber } from '../exercise-solution/exercise-solution-utils';
import { DisplayedSolution } from '../exercise-solution/exercise-solution-model';
import { hypothesis, questionWith } from '../exercise-testing/exercise-fixtures';
import { Question } from '../exercise-model';
import { parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { getGridDrawing } from './exercise-grid-drawing-utils';

const questions = parseExerciseFile(exerciseFile).questions;

/** A column with two branches, a single cell, a row with a long chain in two branches. */
const RECORDED_QUESTION_NUMBERS = [1, 2, 4];

function getQuestion(questionNumber: number): Question {
  // Questions are numbered from 1, in the order of the file.
  const question = questions.at(questionNumber - 1);
  if (question === undefined) {
    throw new Error(`No question ${questionNumber} in the exercise file`);
  }
  return question;
}

function getRecordedSolutions(question: Question): [string, DisplayedSolution | null][] {
  return [
    ['before the answer', null],
    ['at step 1', { frames: question.solution, currentStepNumber: 1 }],
    [
      'with the whole solution',
      { frames: question.solution, currentStepNumber: getLastStepNumber(question.solution) },
    ],
  ];
}

/** One line per element, in list order (the order changes how arrows bend). */
function toDrawingLines(drawing: Required<GridDrawing>): string {
  const lines: string[] = [];
  for (const { cell, digit } of drawing.digits) {
    lines.push(`digit ${getCellName(cell)} ${digit}`);
  }
  for (const candidate of drawing.candidates) {
    lines.push(toCandidateLine(candidate));
  }
  for (const zone of drawing.zones) {
    lines.push(toZoneLine(zone));
  }
  for (const arrow of drawing.arrows) {
    lines.push(toArrowLine(arrow));
  }
  return lines.join('\n');
}

/** "R1C2 3" for the candidate 3 of R1C2. */
function getCandidateName([r, c, digit]: CellDigit): string {
  const cell: Cell = [r, c];
  return `${getCellName(cell)} ${digit}`;
}

/** "candidate R1C2 3 underlined strike(red hidden) circle(blue bold)". */
function toCandidateLine(drawn: DrawnCandidate): string {
  const parts = [`candidate ${getCandidateName(drawn.candidate)}`];
  if (drawn.underlined === true) {
    parts.push('underlined');
  }
  if (drawn.greyed === true) {
    parts.push('greyed');
  }
  if (drawn.strike !== undefined) {
    parts.push(formatMark('strike', [drawn.strike.tone], drawn.strike.hidden));
  }
  if (drawn.circle !== undefined) {
    const bold = drawn.circle.bold === true ? ['bold'] : [];
    parts.push(formatMark('circle', [drawn.circle.tone, ...bold], drawn.circle.hidden));
  }
  if (drawn.frame !== undefined) {
    parts.push(formatMark('frame', [drawn.frame.tone], drawn.frame.hidden));
  }
  return parts.join(' ');
}

/** "strike(red hidden)". */
function formatMark(name: string, details: string[], hidden: boolean | undefined): string {
  const allDetails = hidden === true ? [...details, 'hidden'] : details;
  return `${name}(${allDetails.join(' ')})`;
}

function toZoneLine({ cells, fill, outline }: DrawnZone): string {
  return `zone ${fill} ${outline} ${cells.map(getCellName).join(' ')}`;
}

function toArrowLine({ from, to, tone, label, hidden }: DrawnArrow): string {
  const parts = [`arrow ${getCandidateName(from)} -> ${getCandidateName(to)} ${tone}`];
  if (label !== undefined) {
    parts.push(`label ${label}`);
  }
  if (hidden === true) {
    parts.push('hidden');
  }
  return parts.join(' ');
}

describe('exercise grid drawing', () => {
  describe('digits', () => {
    it('are the placed digits, row by row', () => {
      const question = questionWith({ digits: { '4,7': 3, '0,0': 5 } });
      expect(getGridDrawing(question, null).digits).toEqual([
        { cell: [0, 0], digit: 5 },
        { cell: [4, 7], digit: 3 },
      ]);
    });
  });

  describe('candidates', () => {
    it('are those of the empty cells, row by row', () => {
      const question = questionWith({
        digits: { '0,1': 7 },
        candidates: { '8,8': [2], '0,0': [1, 9], '0,1': [4] },
      });
      const candidates = getGridDrawing(question, null).candidates;
      expect(candidates.map(({ candidate }) => candidate)).toEqual([
        [0, 0, 1],
        [0, 0, 9],
        [8, 8, 2],
      ]);
    });

    it('are underlined when listed in `underlined`', () => {
      const question = questionWith({ candidates: { '0,0': [1, 2] }, underlined: [[0, 0, 2]] });
      const [one, two] = getGridDrawing(question, null).candidates;
      expect(one.underlined).toBe(false);
      expect(two.underlined).toBe(true);
    });

    it('end with the eliminated ones, grey and struck, before and after the answer', () => {
      const question = questionWith({ candidates: { '0,0': [1] }, eliminated: [[0, 0, 4]] });
      const eliminated: DrawnCandidate = {
        candidate: [0, 0, 4],
        greyed: true,
        strike: { tone: 'red' },
      };
      const displayedSolution = { frames: [hypothesis([0, 0, 1])], currentStepNumber: 0 };
      expect(getGridDrawing(question, null).candidates.at(-1)).toEqual(eliminated);
      expect(getGridDrawing(question, displayedSolution).candidates.at(-1)).toEqual(eliminated);
    });
  });

  describe('zones', () => {
    it('are the red zone, then the green start cell on top of it', () => {
      const question = questionWith({ startCell: [1, 2] });
      const zones = getGridDrawing(question, null).zones;
      expect(zones.map(({ fill }) => fill)).toEqual(['red-hatched', 'green']);
      expect(zones[1]).toEqual({ cells: [[1, 2]], fill: 'green', outline: 'solid' });
    });

    it('outline a whole unit with dashes', () => {
      const row = getRowCells(3);
      const question = questionWith({
        redZone: { kind: 'unit', name: 'row 4', digit: 6, cells: row },
      });
      const [redZone] = getGridDrawing(question, null).zones;
      expect(redZone).toEqual({ cells: row, fill: 'red-hatched', outline: 'dashed' });
    });

    it('outline a single cell with a solid line', () => {
      const question = questionWith({
        redZone: { kind: 'cell', name: 'R5C9', digit: null, cells: [[4, 8]] },
      });
      const [redZone] = getGridDrawing(question, null).zones;
      expect(redZone).toEqual({ cells: [[4, 8]], fill: 'red-hatched', outline: 'solid' });
    });
  });

  // Update this snapshot only for an intended change, after reading the diff.
  describe('of questions of the exercise file', () => {
    for (const questionNumber of RECORDED_QUESTION_NUMBERS) {
      const question = getQuestion(questionNumber);
      for (const [moment, displayedSolution] of getRecordedSolutions(question)) {
        it(`draws question ${questionNumber} ${moment} as before`, () => {
          expect(toDrawingLines(getGridDrawing(question, displayedSolution))).toMatchSnapshot();
        });
      }
    }
  });
});
