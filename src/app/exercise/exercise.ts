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
import { ExerciseNav } from './exercise-nav/exercise-nav';
import { ExerciseTitle } from './exercise-title/exercise-title';
import { ExerciseNextActions } from './exercise-next-actions/exercise-next-actions';
import { ExerciseSkeleton } from './exercise-skeleton/exercise-skeleton';
import { ExerciseLoadError } from './exercise-load-error/exercise-load-error';
import { ExerciseMoveNotFound } from './exercise-move-not-found/exercise-move-not-found';
import { ExerciseStatement } from './exercise-statement/exercise-statement';
import { ExerciseSolutionSteps } from './exercise-solution-steps/exercise-solution-steps';
import { ExerciseExplanation } from './exercise-explanation/exercise-explanation';

@Component({
  selector: 'app-exercise',
  imports: [
    ExerciseTitle,
    ExerciseNav,
    ExerciseGrid,
    ExerciseStatement,
    ExerciseExplanation,
    ExerciseSolutionSteps,
    ExerciseNextActions,
    ExerciseSkeleton,
    ExerciseLoadError,
    ExerciseMoveNotFound,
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
  /** The first move of each series of the puzzle, series 1 first: the page decides where they lead. */
  readonly seriesPaths = input.required<string[]>();
  /** The move to show first (1 = first); the user then changes move without the parent. */
  readonly moveNumber = input.required<number>();
  /** The move now shown, after ‹ ›, "Next move" or "First move": the parent may update the URL. */
  readonly moveNumberChange = output<number>();

  protected readonly store = inject(ExerciseStore);

  private readonly injector = inject(Injector);
  // Absent while loading or when the move is not found.
  private readonly statement = viewChild(ExerciseStatement);
  // Present only once the solution is shown.
  private readonly actions = viewChild(ExerciseNextActions);

  ngOnInit(): void {
    this.store.initExercise(
      { date: this.date, seriesNumber: this.seriesNumber, moveNumber: this.moveNumber },
      this.injector,
    );
  }

  protected retryLoadOnceOnline(): void {
    if (this.store.hasLoadError()) {
      this.store.retryLoad();
    }
  }

  /** Ignored on the first move (← key). */
  protected showPreviousMove(): void {
    if (!this.store.hasPreviousMove()) {
      return;
    }
    this.store.showPreviousMove();
    this.moveNumberChange.emit(this.store.moveNumber());
  }

  /** Ignored on the last move (→ key). */
  protected showNextMove(): void {
    if (!this.store.hasNextMove()) {
      return;
    }
    this.store.showNextMove();
    this.moveNumberChange.emit(this.store.moveNumber());
  }

  /** The button disappears with the solution: move the focus instead of losing it. */
  protected showNextMoveAndFocusShowSolution(): void {
    this.showNextMove();
    this.focusShowSolutionButton();
  }

  /** The button disappears with the solution: move the focus instead of losing it. */
  protected showFirstMoveAndFocusShowSolution(): void {
    this.showFirstMove();
    this.focusShowSolutionButton();
  }

  private showFirstMove(): void {
    this.store.showFirstMove();
    this.moveNumberChange.emit(this.store.moveNumber());
  }

  /** The clicked button disappears: move the focus instead of losing it. */
  protected showSolution(): void {
    this.store.showSolution();
    afterNextRender(() => this.focusNextAction(), { injector: this.injector });
  }

  /** "Next move" if there is one, else "First move". */
  private focusNextAction(): void {
    if (this.store.hasNextMove()) {
      this.actions()?.focusNextMoveButton();
      return;
    }
    this.actions()?.focusFirstMoveButton();
  }

  protected hideSolution(): void {
    this.store.hideSolution();
    this.focusShowSolutionButton();
  }

  /** After the next render: the button of a new move or of a solution hidden again. */
  private focusShowSolutionButton(): void {
    afterNextRender(() => this.statement()?.focusShowSolutionButton(), {
      injector: this.injector,
    });
  }
}
