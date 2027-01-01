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
import { contradiction, forced, hypothesis, moveWith } from '../exercise-testing/exercise-fixtures';
import { Move, RedZone } from '../exercise-model';
import { parseExerciseFile } from '../exercise-file/exercise-file-utils';
import { getGridDrawing } from './exercise-grid-drawing-utils';

const moves = parseExerciseFile(exerciseFile).moves;

/** A column with two branches, a single cell, a row with a long chain in two branches. */
const RECORDED_MOVE_NUMBERS = [1, 2, 4];

function getMove(moveNumber: number): Move {
  // Moves are numbered from 1, in the order of the file.
  const move = moves.at(moveNumber - 1);
  if (move === undefined) {
    throw new Error(`No move ${moveNumber} in the exercise file`);
  }
  return move;
}

function getRecordedSolutions(move: Move): [string, DisplayedSolution | null][] {
  return [
    ['with the solution hidden', null],
    ['at step 1', { frames: move.solution, currentStepNumber: 1 }],
    [
      'with the whole solution',
      { frames: move.solution, currentStepNumber: getLastStepNumber(move.solution) },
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
    it('are the digits of the grid, row by row', () => {
      const move = moveWith({ digits: { '0,0': 5 }, placed: { '4,7': 3 } });
      expect(getGridDrawing(move, null).digits.map(({ cell, digit }) => ({ cell, digit }))).toEqual(
        [
          { cell: [0, 0], digit: 5 },
          { cell: [4, 7], digit: 3 },
        ],
      );
    });

    it('are marked placed when they are not in the starting grid', () => {
      const move = moveWith({ digits: { '0,0': 5 }, placed: { '4,7': 3 } });
      expect(getGridDrawing(move, null).digits.map(({ placed }) => placed)).toEqual([false, true]);
    });
  });

  describe('candidates', () => {
    it('are those of the empty cells, row by row', () => {
      const move = moveWith({
        digits: { '0,1': 7 },
        candidates: { '8,8': [2], '0,0': [1, 9], '0,1': [4] },
      });
      const candidates = getGridDrawing(move, null).candidates;
      expect(candidates.map(({ candidate }) => candidate)).toEqual([
        [0, 0, 1],
        [0, 0, 9],
        [8, 8, 2],
      ]);
    });

    it('are underlined when listed in `underlined`', () => {
      const move = moveWith({ candidates: { '0,0': [1, 2] }, underlined: [[0, 0, 2]] });
      const [one, two] = getGridDrawing(move, null).candidates;
      expect(one.underlined).toBe(false);
      expect(two.underlined).toBe(true);
    });

    it('end with the eliminated ones, grey and struck, with the solution hidden or shown', () => {
      const move = moveWith({ candidates: { '0,0': [1] }, eliminated: [[0, 0, 4]] });
      const eliminated: DrawnCandidate = {
        candidate: [0, 0, 4],
        greyed: true,
        strike: { tone: 'red' },
      };
      const displayedSolution = { frames: [hypothesis([0, 0, 1])], currentStepNumber: 0 };
      expect(getGridDrawing(move, null).candidates.at(-1)).toEqual(eliminated);
      expect(getGridDrawing(move, displayedSolution).candidates.at(-1)).toEqual(eliminated);
    });

    describe('of a cell with all its candidates drawn', () => {
      // R1C1 sees 1 to 7 in its row: 8 and 9 are left.
      const digits = { '0,1': 1, '0,2': 2, '0,3': 3, '0,4': 4, '0,5': 5, '0,6': 6, '0,7': 7 };
      const redZone: RedZone = { kind: 'cell', name: 'R1C1', digit: null, cells: [[0, 0]] };
      const move = moveWith({ digits, candidates: { '0,0': [8, 9] }, redZone });
      const frames = [hypothesis([0, 8, 8], [[0, 0, 8]]), forced([0, 0, 9], 0), contradiction()];

      function getCandidateLines(displayedSolution: DisplayedSolution | null): string[] {
        return getGridDrawing(move, displayedSolution).candidates.map(toCandidateLine);
      }

      it('are on a grey square', () => {
        expect(getCandidateLines(null)).toEqual([
          'candidate R1C1 8 frame(grey)',
          'candidate R1C1 9 frame(grey)',
        ]);
      });

      it('keep the grey square under a red square still hidden', () => {
        const atStep1 = { frames, currentStepNumber: 0 };
        expect(getCandidateLines(atStep1)[0]).toContain('frame(grey)');
      });

      it('lose the grey square under a red square shown', () => {
        const wholeSolution = { frames, currentStepNumber: getLastStepNumber(frames) };
        expect(getCandidateLines(wholeSolution)[0]).toContain('frame(red)');
      });
    });

    it('of a cell with a candidate left out are on no square', () => {
      const move = moveWith({ candidates: { '0,0': [8, 9] } });
      expect(getGridDrawing(move, null).candidates[0].frame).toBeUndefined();
    });
  });

  describe('zones', () => {
    it('are the red zone, then the green start cell on top of it', () => {
      const move = moveWith({ startCell: [1, 2] });
      const zones = getGridDrawing(move, null).zones;
      expect(zones.map(({ fill }) => fill)).toEqual(['red-hatched', 'green']);
      expect(zones[1]).toEqual({ cells: [[1, 2]], fill: 'green', outline: 'solid' });
    });

    it('outline a whole unit with dashes', () => {
      const row = getRowCells(3);
      const move = moveWith({
        redZone: { kind: 'unit', name: 'row 4', digit: 6, cells: row },
      });
      const [redZone] = getGridDrawing(move, null).zones;
      expect(redZone).toEqual({ cells: row, fill: 'red-hatched', outline: 'dashed' });
    });

    it('outline a single cell with a solid line', () => {
      const move = moveWith({
        redZone: { kind: 'cell', name: 'R5C9', digit: null, cells: [[4, 8]] },
      });
      const [redZone] = getGridDrawing(move, null).zones;
      expect(redZone).toEqual({ cells: [[4, 8]], fill: 'red-hatched', outline: 'solid' });
    });
  });

  // Update this snapshot only for an intended change, after reading the diff.
  describe('of moves of the exercise file', () => {
    for (const moveNumber of RECORDED_MOVE_NUMBERS) {
      const move = getMove(moveNumber);
      for (const [moment, displayedSolution] of getRecordedSolutions(move)) {
        it(`draws move ${moveNumber} ${moment} as before`, () => {
          expect(toDrawingLines(getGridDrawing(move, displayedSolution))).toMatchSnapshot();
        });
      }
    }
  });
});
