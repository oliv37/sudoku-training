import {
  Component,
  Injector,
  OnInit,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ExerciseStore } from './exercise-store/exercise-store';
import { ExerciseGrid } from './exercise-grid/exercise-grid';
import { ExerciseCandidates } from './exercise-candidates/exercise-candidates';
import { ExerciseNav } from './exercise-nav/exercise-nav';
import { ExerciseTitle } from './exercise-title/exercise-title';
import { ExerciseNextActions } from './exercise-next-actions/exercise-next-actions';
import { ExerciseSkeleton } from './exercise-skeleton/exercise-skeleton';
import { ExerciseLoadError } from './exercise-load-error/exercise-load-error';
import { ExerciseQuestionNotFound } from './exercise-question-not-found/exercise-question-not-found';
import { ExerciseQuestion } from './exercise-question/exercise-question';
import { ExerciseSolutionSteps } from './exercise-solution-steps/exercise-solution-steps';
import { ExerciseExplanation } from './exercise-explanation/exercise-explanation';

let nextId = 0;

@Component({
  selector: 'app-exercise',
  imports: [
    ExerciseTitle,
    ExerciseNav,
    ExerciseGrid,
    ExerciseQuestion,
    ExerciseCandidates,
    ExerciseExplanation,
    ExerciseSolutionSteps,
    ExerciseNextActions,
    ExerciseSkeleton,
    ExerciseLoadError,
    ExerciseQuestionNotFound,
  ],
  providers: [ExerciseStore],
  // Stacked; a CSS grid on wide landscape screens (layout in this domain's CLAUDE.md).
  host: {
    class:
      'flex flex-col gap-4 md:landscape:grid md:landscape:h-full md:landscape:grid-cols-[auto_minmax(20rem,28rem)] md:landscape:grid-rows-[auto_auto_1fr] md:landscape:justify-center md:landscape:gap-x-10 md:landscape:gap-y-8 md:landscape:@container-size',
    '(window:online)': 'retryLoadOnceOnline()',
  },
  templateUrl: './exercise.html',
})
export class Exercise implements OnInit {
  readonly date = input.required<string>();
  readonly seriesNumber = input.required<number>();
  /** The series of the puzzle are numbered 1 to `seriesCount`: one button each. */
  readonly seriesCount = input.required<number>();
  /** A series button was clicked: the parent shows that series. */
  readonly seriesNumberChange = output<number>();
  /** The question to show first (1 = first); the user then changes question without the parent. */
  readonly questionNumber = input.required<number>();
  /** The question now shown, after ‹ ›, "Next question" or "First question": the parent may update the URL. */
  readonly questionNumberChange = output<number>();

  protected readonly store = inject(ExerciseStore);

  /** Unique even if several exercises are shown. */
  protected readonly questionId = `exercise-question-${nextId++}`;

  private readonly injector = inject(Injector);
  private readonly candidates = viewChild.required(ExerciseCandidates);
  // Present only once found.
  private readonly actions = viewChild(ExerciseNextActions);

  ngOnInit(): void {
    this.store.initExercise(
      { date: this.date, seriesNumber: this.seriesNumber, questionNumber: this.questionNumber },
      this.injector,
    );
  }

  protected retryLoadOnceOnline(): void {
    if (this.store.hasLoadError()) {
      this.store.retryLoad();
    }
  }

  /** Ignored on the first question (← key). */
  protected showPreviousQuestion(): void {
    if (!this.store.hasPreviousQuestion()) {
      return;
    }
    this.store.showPreviousQuestion();
    this.questionNumberChange.emit(this.store.questionNumber());
  }

  /** Ignored on the last question (→ key). */
  protected showNextQuestion(): void {
    if (!this.store.hasNextQuestion()) {
      return;
    }
    this.store.showNextQuestion();
    this.questionNumberChange.emit(this.store.questionNumber());
  }

  /** The button disappears with the answer: move the focus instead of losing it. */
  protected showNextQuestionAndFocusFirstCandidate(): void {
    this.showNextQuestion();
    this.focusFirstCandidate();
  }

  /** The button disappears with the answer: move the focus instead of losing it. */
  protected showFirstQuestionAndFocusFirstCandidate(): void {
    this.showFirstQuestion();
    this.focusFirstCandidate();
  }

  private showFirstQuestion(): void {
    this.store.showFirstQuestion();
    this.questionNumberChange.emit(this.store.questionNumber());
  }

  /** The clicked button becomes disabled: move the focus instead of losing it. */
  protected selectAnswer(digit: number): void {
    this.store.selectAnswer(digit);
    afterNextRender(() => this.focusAfterAnswer(digit), { injector: this.injector });
  }

  /** Wrong: the next candidate. Found: "Next question" if there is one, else "First question". */
  private focusAfterAnswer(digit: number): void {
    if (!this.store.isCorrectAnswerFound()) {
      this.candidates().focusEnabledCandidateAfter(digit);
      return;
    }
    if (this.store.hasNextQuestion()) {
      this.actions()?.focusNextQuestionButton();
      return;
    }
    this.actions()?.focusFirstQuestionButton();
  }

  protected resetAnswer(): void {
    this.store.resetAnswer();
    this.focusFirstCandidate();
  }

  /** After the next render: the candidates of a new question or of a reset one. */
  private focusFirstCandidate(): void {
    afterNextRender(() => this.candidates().focusFirstCandidate(), { injector: this.injector });
  }
}
