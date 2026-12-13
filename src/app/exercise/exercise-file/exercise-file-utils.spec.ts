import realExerciseFile from '../../../../public/data/exercises-2026-12-12-1.json';
import { getExerciseFileUrl, parseExerciseFile } from './exercise-file-utils';
import { ExerciseFile, QuestionFile } from './exercise-file-model';

const EMPTY_GRID = '0'.repeat(81);

/** A question of the file with only what a test needs; the other fields are left empty. */
function questionFileWith(fields: Partial<QuestionFile>): QuestionFile {
  return {
    values: EMPTY_GRID,
    candidates: [],
    underlined: [],
    eliminated: [],
    target: { type: 'cell', cell: [8, 8] },
    hypothesis: { cell: [0, 0], digit: 1, strikes: [] },
    steps: [],
    otherAnswers: [],
    hint: null,
    ...fields,
  };
}

function exerciseFileWith(exercises: QuestionFile[]): ExerciseFile {
  return { date: '2026-01-01', series: 1, grid: EMPTY_GRID, exercises };
}

/** The one question of a file made of `question` alone. */
function parsedQuestion(question: QuestionFile) {
  return parseExerciseFile(exerciseFileWith([question])).questions[0];
}

describe('exercise file', () => {
  it('is named after the date of the puzzle and the series', () => {
    expect(getExerciseFileUrl('2026-12-12', 2)).toBe('/data/exercises-2026-12-12-2.json');
  });

  it('reads the date and the questions of the exercise', () => {
    const exercise = parseExerciseFile(
      exerciseFileWith([questionFileWith({}), questionFileWith({})]),
    );
    expect(exercise.date).toBe('2026-01-01');
    expect(exercise.questions.length).toBe(2);
  });

  it('reads the start cell, the expected answer and the texts of a question', () => {
    const question = parsedQuestion(
      questionFileWith({
        underlined: [[0, 1, 4]],
        eliminated: [[2, 3, 7]],
        hypothesis: { cell: [1, 5], digit: 6, strikes: [] },
        steps: [
          { cell: [2, 2], digit: 3, strikes: [], cause: 0 },
          { cell: [3, 3], digit: 4, strikes: [], cause: 1 },
        ],
        hint: 'Look at box 3',
      }),
    );
    expect(question.underlined).toEqual([[0, 1, 4]]);
    expect(question.eliminated).toEqual([[2, 3, 7]]);
    expect(question.startCell).toEqual([1, 5]);
    expect(question.expectedAnswer).toBe(6);
    expect(question.stepCount).toBe(2);
    expect(question.missedClue).toBe('Look at box 3');
  });

  it('reads the placed digits and the candidates of the 81 cells, row by row', () => {
    const values = EMPTY_GRID.slice(0, 14) + '6' + EMPTY_GRID.slice(15);
    const question = parsedQuestion(
      questionFileWith({
        values,
        candidates: [
          [8, 8, 2],
          [8, 8, 7],
        ],
      }),
    );
    expect(question.digits[14]).toBe(6);
    expect(question.candidates.length).toBe(81);
    expect(question.candidates[80]).toEqual([2, 7]);
    // A cell absent from `candidates` has none.
    expect(question.candidates[14]).toEqual([]);
  });

  describe('red zone', () => {
    it('is a row, a column or a box, numbered from 1 in its name', () => {
      const names = (['row', 'column', 'box'] as const).map(
        (type) =>
          parsedQuestion(questionFileWith({ target: { type, index: 2, digit: 6 } })).redZone.name,
      );
      expect(names).toEqual(['row 3', 'column 3', 'box 3']);
    });

    it('holds the cells of its unit, boxes numbered left to right then top to bottom', () => {
      const question = parsedQuestion(
        questionFileWith({ target: { type: 'box', index: 5, digit: 6 } }),
      );
      expect(question.redZone).toEqual({
        kind: 'unit',
        name: 'box 6',
        digit: 6,
        cells: [
          [3, 6],
          [3, 7],
          [3, 8],
          [4, 6],
          [4, 7],
          [4, 8],
          [5, 6],
          [5, 7],
          [5, 8],
        ],
      });
      expect(question.contradiction).toBe('No 6 left in box 6');
    });

    it('is a single cell left without candidates', () => {
      const question = parsedQuestion(questionFileWith({ target: { type: 'cell', cell: [4, 8] } }));
      expect(question.redZone).toEqual({
        kind: 'cell',
        name: 'R5C9',
        digit: null,
        cells: [[4, 8]],
      });
      expect(question.contradiction).toBe('R5C9 has no candidate left');
    });
  });

  it('reads the solution: the hypothesis, the forced placements, then the red zone left empty', () => {
    const question = parsedQuestion(
      questionFileWith({
        target: { type: 'cell', cell: [0, 8] },
        hypothesis: { cell: [0, 0], digit: 5, strikes: [[0, 1, 5]] },
        steps: [{ cell: [0, 1], digit: 3, strikes: [[0, 8, 3]], cause: 0 }],
      }),
    );
    expect(question.solution).toEqual([
      { kind: 'hypothesis', placement: [0, 0, 5], eliminations: [[0, 1, 5]] },
      { kind: 'forced', placement: [0, 1, 3], eliminations: [[0, 8, 3]], causeStep: 0 },
      { kind: 'contradiction', cells: [[0, 8]] },
    ]);
  });

  it('reads the other accepted answers with their own solution', () => {
    const question = parsedQuestion(
      questionFileWith({
        target: { type: 'cell', cell: [0, 8] },
        otherAnswers: [
          {
            hypothesis: { cell: [0, 0], digit: 8, strikes: [] },
            steps: [{ cell: [0, 1], digit: 3, strikes: [], cause: 0 }],
          },
        ],
      }),
    );
    expect(question.otherAnswers).toEqual([
      {
        answer: 8,
        solution: [
          { kind: 'hypothesis', placement: [0, 0, 8], eliminations: [] },
          { kind: 'forced', placement: [0, 1, 3], eliminations: [], causeStep: 0 },
          { kind: 'contradiction', cells: [[0, 8]] },
        ],
        stepCount: 1,
      },
    ]);
  });

  it('reads every question of a real exercise file into a chain from a hypothesis to a contradiction', () => {
    const exercise = parseExerciseFile(realExerciseFile);
    expect(exercise.date).toBe('2026-12-12');
    expect(exercise.questions.length).toBe(6);
    for (const question of exercise.questions) {
      expect(question.solution.at(0)?.kind).toBe('hypothesis');
      expect(question.solution.at(-1)?.kind).toBe('contradiction');
    }
  });
});
