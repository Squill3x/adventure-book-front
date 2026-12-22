import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  exhaustMap,
  map,
  merge,
  Observable,
  of,
  startWith,
  Subject,
  switchMap,
} from 'rxjs';

import { ButtonDirective } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';

import { Book, BookHealthResponse, UserBookSectionResponse } from '../../model/book.model';
import { BookService } from '../../services/book.service';

interface PlayState {
  loading: boolean;
  book: Book | null;
  progress: UserBookSectionResponse | null;
  error: string | null;
  health: HealthState;
}

type HealthState =
  { status: 'loading' } | { status: 'error' } | { status: 'success'; data: BookHealthResponse };
type ChoiceState = Omit<PlayState, 'health'>;

const INITIAL_HEALTH: HealthState = { status: 'loading' };
const INITIAL_STATE: PlayState = {
  loading: true,
  book: null,
  progress: null,
  error: null,
  health: INITIAL_HEALTH,
};
const BOOK_ERROR = 'Could not load this adventure. Please return to the library and try again.';
const SECTION_ERROR = 'Could not load the next section. Please try that choice again.';
const RESTART_ERROR = 'Could not restart or reload this adventure. Please try again.';

@Component({
  selector: 'advbk-play',
  imports: [RouterLink, ButtonDirective, MessageModule, SkeletonModule, TagModule],
  templateUrl: './play.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayComponent {
  private readonly _route: ActivatedRoute = inject(ActivatedRoute);
  private readonly _books: BookService = inject(BookService);

  // Actions
  protected readonly choose$: Subject<number> = new Subject<number>();
  protected readonly restart$: Subject<void> = new Subject<void>();
  protected readonly retryHealth$: Subject<void> = new Subject<void>();

  // Sources
  private readonly _play$: Observable<PlayState> = this._route.paramMap.pipe(
    map((params: ParamMap): string | null => params.get('id')),
    distinctUntilChanged(),
    switchMap((id: string | null): Observable<PlayState> => {
      if (!id) {
        return of({ ...INITIAL_STATE, loading: false, error: BOOK_ERROR });
      }

      return this._books.getBook(id).pipe(
        switchMap((book: Book): Observable<PlayState> => {
          let currentBook = book;
          let progress: UserBookSectionResponse | null = null;

          const choices$ = merge(
            this.choose$.pipe(map((optionId) => ({ type: 'choice' as const, optionId }))),
            this.restart$.pipe(map(() => ({ type: 'restart' as const }))),
          ).pipe(
            exhaustMap((action): Observable<ChoiceState> => {
              if (action.type === 'restart') {
                return this._books.chooseOption(book.id, 'restart', -1).pipe(
                  switchMap(() => this._books.getBook(book.id)),
                  map((restartedBook: Book): ChoiceState => {
                    currentBook = restartedBook;
                    progress = null;
                    this.retryHealth$.next();
                    return { loading: false, book: currentBook, progress, error: null };
                  }),
                  catchError((): Observable<ChoiceState> =>
                    of({ loading: false, book: currentBook, progress, error: RESTART_ERROR }),
                  ),
                  startWith<ChoiceState>({
                    loading: true,
                    book: currentBook,
                    progress,
                    error: null,
                  }),
                );
              }

              const section = progress?.section ?? currentBook.begin;

              return this._books.chooseOption(currentBook.id, section.id, action.optionId).pipe(
                map((response: UserBookSectionResponse): ChoiceState => {
                  if (!Number.isFinite(response.health)) {
                    throw new Error('Invalid health returned for the selected choice');
                  }

                  progress = response;
                  return { loading: false, book: currentBook, progress, error: null };
                }),
                catchError((): Observable<ChoiceState> =>
                  of({ loading: false, book: currentBook, progress, error: SECTION_ERROR }),
                ),
                startWith<ChoiceState>({ loading: true, book: currentBook, progress, error: null }),
              );
            }),
            startWith<ChoiceState>({ loading: false, book, progress, error: null }),
          );

          const health$ = this.retryHealth$.pipe(
            startWith(undefined),
            switchMap((): Observable<HealthState> =>
              this._books.getHealth(book.id).pipe(
                map((data: BookHealthResponse): HealthState => {
                  if (
                    !Number.isFinite(data.health) ||
                    !Number.isFinite(data.maxHealth) ||
                    data.maxHealth <= 0
                  ) {
                    throw new Error('Invalid health returned for the adventure');
                  }
                  return { status: 'success', data };
                }),
                catchError((): Observable<HealthState> => of({ status: 'error' })),
                startWith<HealthState>(INITIAL_HEALTH),
              ),
            ),
          );

          return combineLatest([choices$, health$]).pipe(
            map(([play, health]): PlayState => ({
              ...play,
              health,
            })),
          );
        }),
        catchError((): Observable<PlayState> =>
          of({ ...INITIAL_STATE, loading: false, error: BOOK_ERROR }),
        ),
        startWith(INITIAL_STATE),
      );
    }),
    takeUntilDestroyed(),
  );

  // Selectors

  // State
  protected readonly state: Signal<PlayState> = toSignal(this._play$, {
    initialValue: INITIAL_STATE,
  });

  protected readonly healthBar = computed(() => {
    const play = this.state();
    if (play.health.status !== 'success') {
      return null;
    }

    const current = play.progress?.health ?? play.health.data.health;
    const max = play.health.data.maxHealth;
    return { current, max, percent: Math.min(100, Math.max(0, (current / max) * 100)) };
  });
}
