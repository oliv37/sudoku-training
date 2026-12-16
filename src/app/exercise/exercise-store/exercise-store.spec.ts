import { ApplicationRef, Injector, WritableSignal, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import exerciseFile from '../../../../public/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
import { ExerciseStore } from './exercise-store';

const DATE = '2026-12-12';
const EXERCISE_FILE_URL = '/data/puzzle/2026-12-12/v1_0/exercises-2026-12-12-1.json';
const QUESTION_COUNT = exerciseFile.exercises.length;
// Question 1: R1C6 holds 4, 5 and 8; only 8 leads to a contradiction.
const WRONG_DIGIT = 4;
const OTHER_WRONG_DIGIT = 5;
const CORRECT_DIGIT = 8;

describe('ExerciseStore', () => {
  let store: InstanceType<typeof ExerciseStore>;
  let httpTesting: HttpTestingController;
  let date: WritableSignal<string>;
  let questionNumber: WritableSignal<number>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ExerciseStore, provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(ExerciseStore);
    httpTesting = TestBed.inject(HttpTestingController);
    date = signal(DATE);
    questionNumber = signal(1);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  function initExercise(): void {
    store.initExercise({ date, seriesNumber: signal(1), questionNumber }, TestBed.inject(Injector));
    TestBed.tick();
  }

  async function serveExerciseFileRequest(): Promise<void> {
    httpTesting.expectOne(EXERCISE_FILE_URL).flush(exerciseFile);
    await TestBed.inject(ApplicationRef).whenStable();
  }

  async function failExerciseFileRequest(status: number): Promise<void> {
    httpTesting.expectOne(EXERCISE_FILE_URL).flush(null, { status, statusText: 'Error' });
    await TestBed.inject(ApplicationRef).whenStable();
  }

  async function loadExercise(): Promise<void> {
    initExercise();
    await serveExerciseFileRequest();
  }

  describe('exercise file', () => {
    it('has no exercise while the file loads', () => {
      initExercise();

      expect(store.exercise()).toBeNull();
      expect(store.isLoading()).toBe(true);
      expect(store.hasLoadError()).toBe(false);
      httpTesting.expectOne(EXERCISE_FILE_URL);
    });

    it('has the exercise once the file is loaded', async () => {
      await loadExercise();

      expect(store.exercise()?.date).toBe(DATE);
      expect(store.questionCount()).toBe(QUESTION_COUNT);
      expect(store.isLoading()).toBe(false);
      expect(store.hasLoadError()).toBe(false);
    });

    it('has a load error when the file is missing', async () => {
      initExercise();
      await failExerciseFileRequest(404);

      expect(store.hasLoadError()).toBe(true);
      expect(store.exercise()).toBeNull();
    });

    it('has a load error, without any request, for a date without puzzle', async () => {
      date.set('1999-01-01');
      initExercise();
      await TestBed.inject(ApplicationRef).whenStable();

      expect(store.hasLoadError()).toBe(true);
      httpTesting.expectNone(() => true);
    });

    it('loads the file again on retry', async () => {
      initExercise();
      await failExerciseFileRequest(500);

      store.retryLoad();
      TestBed.tick();
      await serveExerciseFileRequest();

      expect(store.hasLoadError()).toBe(false);
      expect(store.questionCount()).toBe(QUESTION_COUNT);
    });
  });

  describe('questions', () => {
    it('starts at the question given', async () => {
      questionNumber.set(3);
      await loadExercise();

      expect(store.questionNumber()).toBe(3);
      expect(store.question()).toBe(store.exercise()?.questions[2]);
    });

    it('follows the question given', async () => {
      await loadExercise();

      questionNumber.set(2);
      TestBed.tick();

      expect(store.questionNumber()).toBe(2);
    });

    it('shows the next and the previous question', async () => {
      await loadExercise();

      store.showNextQuestion();
      expect(store.questionNumber()).toBe(2);
      expect(store.hasPreviousQuestion()).toBe(true);

      store.showPreviousQuestion();
      expect(store.questionNumber()).toBe(1);
    });

    it('stays on the first question', async () => {
      await loadExercise();

      store.showPreviousQuestion();

      expect(store.hasPreviousQuestion()).toBe(false);
      expect(store.questionNumber()).toBe(1);
    });

    it('stays on the last question', async () => {
      questionNumber.set(QUESTION_COUNT);
      await loadExercise();

      store.showNextQuestion();

      expect(store.hasNextQuestion()).toBe(false);
      expect(store.questionNumber()).toBe(QUESTION_COUNT);
    });

    it('shows the first question', async () => {
      questionNumber.set(3);
      await loadExercise();

      store.showFirstQuestion();

      expect(store.questionNumber()).toBe(1);
    });

    it('reports a question that is not in the exercise, once the file is loaded', async () => {
      questionNumber.set(QUESTION_COUNT + 1);
      initExercise();
      expect(store.isQuestionNotFound()).toBe(false);

      await serveExerciseFileRequest();

      expect(store.question()).toBeNull();
      expect(store.isQuestionNotFound()).toBe(true);
    });
  });

  describe('answer', () => {
    function getCandidateStates(): string[] {
      return store.candidatesWithState().map(({ digit, state }) => `${digit} ${state}`);
    }

    it('offers the candidates of the start cell, none selected', async () => {
      await loadExercise();

      expect(getCandidateStates()).toEqual(['4 idle', '5 idle', '8 idle']);
      expect(store.lastSelectedCandidate()).toBeNull();
      expect(store.isCorrectAnswerFound()).toBe(false);
    });

    it('marks a wrong candidate and lets the user keep looking', async () => {
      await loadExercise();

      store.selectAnswer(WRONG_DIGIT);

      expect(getCandidateStates()).toEqual(['4 wrong', '5 idle', '8 idle']);
      expect(store.lastSelectedCandidate()).toEqual({ digit: WRONG_DIGIT, correct: false });
      expect(store.isCorrectAnswerFound()).toBe(false);
    });

    it('ignores a candidate already selected', async () => {
      await loadExercise();

      store.selectAnswer(WRONG_DIGIT);
      store.selectAnswer(OTHER_WRONG_DIGIT);
      store.selectAnswer(WRONG_DIGIT);

      expect(store.selectedCandidates().map(({ digit }) => digit)).toEqual([
        WRONG_DIGIT,
        OTHER_WRONG_DIGIT,
      ]);
      expect(store.lastSelectedCandidate()?.digit).toBe(OTHER_WRONG_DIGIT);
    });

    it('ignores a digit that is not a candidate', async () => {
      await loadExercise();

      store.selectAnswer(1);

      expect(store.selectedCandidates()).toEqual([]);
    });

    it('finds the correct answer', async () => {
      await loadExercise();

      store.selectAnswer(WRONG_DIGIT);
      store.selectAnswer(CORRECT_DIGIT);

      expect(getCandidateStates()).toEqual(['4 wrong', '5 inactive', '8 correct']);
      expect(store.isCorrectAnswerFound()).toBe(true);
      expect(store.selectedCorrectCandidate()?.digit).toBe(CORRECT_DIGIT);
      expect(store.lastSelectedCandidate()).toEqual({ digit: CORRECT_DIGIT, correct: true });
    });

    it('accepts nothing once the correct answer is found', async () => {
      await loadExercise();

      store.selectAnswer(CORRECT_DIGIT);
      store.selectAnswer(WRONG_DIGIT);

      expect(getCandidateStates()).toEqual(['4 inactive', '5 inactive', '8 correct']);
      expect(store.lastSelectedCandidate()?.digit).toBe(CORRECT_DIGIT);
    });

    it('resets the answer', async () => {
      await loadExercise();
      store.selectAnswer(WRONG_DIGIT);
      store.selectAnswer(CORRECT_DIGIT);

      store.resetAnswer();

      expect(getCandidateStates()).toEqual(['4 idle', '5 idle', '8 idle']);
      expect(store.lastSelectedCandidate()).toBeNull();
      expect(store.isCorrectAnswerFound()).toBe(false);
    });

    it('starts unanswered on every new question', async () => {
      await loadExercise();
      store.selectAnswer(CORRECT_DIGIT);

      store.showNextQuestion();

      expect(store.selectedCandidates()).toEqual([]);
      expect(store.candidatesWithState().every(({ state }) => state === 'idle')).toBe(true);
    });
  });

  describe('solution', () => {
    function getExplanationText(): string | undefined {
      return store
        .solutionExplanation()
        ?.map(({ text }) => text)
        .join('');
    }

    it('has none before the correct answer', async () => {
      await loadExercise();

      store.selectAnswer(WRONG_DIGIT);

      expect(store.solution()).toBeNull();
      expect(store.solutionExplanation()).toBeNull();
    });

    it('is the chain of the correct answer, with its explanation', async () => {
      await loadExercise();

      store.selectAnswer(CORRECT_DIGIT);

      expect(store.solution()).toBe(store.question()?.solution);
      expect(getExplanationText()).toBe('If R1C6 is 8, there is no 6 left in column 5.');
    });

    it('has none once the answer is reset', async () => {
      await loadExercise();
      store.selectAnswer(CORRECT_DIGIT);

      store.resetAnswer();

      expect(store.solution()).toBeNull();
      expect(store.solutionExplanation()).toBeNull();
    });
  });
});
