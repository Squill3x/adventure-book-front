import { ChangeDetectionStrategy, Component, computed, inject, input, Signal } from '@angular/core';
import { outputFromObservable, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import {
  catchError,
  defer,
  distinctUntilChanged,
  exhaustMap,
  filter,
  from,
  map,
  merge,
  Observable,
  of,
  share,
  shareReplay,
  startWith,
  Subject,
  switchMap,
  withLatestFrom,
} from 'rxjs';
import { BookSummary } from '../../../model/book.model';
import { BookQuery, BookService } from '../../../services/book.service';
import {
  DIFFICULTY_OPTIONS,
  DifficultyOption,
  isSameQuery,
} from '../book-filters/book-filters.component';
import { FeatureState } from '../../../model/state.model';

interface BookCard {
  book: BookSummary;
  difficulty: DifficultyOption;
}

export interface BooksState extends FeatureState {
  books: BookSummary[];
}

export interface RestartState extends FeatureState {
  bookId: string;
  navigationError: boolean;
}

const LOAD_ERROR = 'Could not load the adventures. Please try again.';
const RESTART_ERROR = 'Could not restart this adventure. Please try again.';
const NAVIGATION_ERROR =
  'The adventure was restarted but could not be opened. Please open it from the library.';

@Component({
  selector: 'advbk-book-card-list',
  imports: [RouterLink, ButtonDirective, CardModule, MessageModule, SkeletonModule, TagModule],
  templateUrl: './book-card-list.component.html',
  host: { class: 'block w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookCardListComponent {
  private readonly _books = inject(BookService);
  private readonly _router = inject(Router);

  private readonly InitialBooks: BooksState = {
    books: [],
    status: 'loading',
    error: null,
  };

  // Inputs
  public readonly query = input.required<BookQuery>();

  // Actions
  protected readonly restart$ = new Subject<BookSummary>();

  // Sources
  private readonly _query$ = toObservable(this.query).pipe(
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _restart$: Observable<RestartState> = this.restart$.pipe(
    exhaustMap((book: BookSummary): Observable<RestartState> =>
      this._books.chooseOption(book.id, 'restart', -1).pipe(
        switchMap((): Observable<RestartState> =>
          defer(() => from(this._router.navigate(['/play', book.id]))).pipe(
            map((navigated: boolean): RestartState => ({
              status: navigated ? 'success' : 'error',
              error: navigated ? null : NAVIGATION_ERROR,
              bookId: book.id,
              navigationError: !navigated,
            })),
            catchError((): Observable<RestartState> =>
              of({
                status: 'error',
                error: NAVIGATION_ERROR,
                bookId: book.id,
                navigationError: true,
              }),
            ),
          ),
        ),
        catchError((): Observable<RestartState> =>
          of({ status: 'error', error: RESTART_ERROR, bookId: book.id, navigationError: false }),
        ),
        startWith<RestartState>({
          status: 'loading',
          error: null,
          bookId: book.id,
          navigationError: false,
        }),
      ),
    ),
    share(),
  );

  private readonly _books$: Observable<BooksState> = merge(
    this._query$.pipe(distinctUntilChanged(isSameQuery)),
    // Reloads the unchanged query, so it must bypass the duplicate filter.
    this._restart$.pipe(
      filter((restart: RestartState): boolean => restart.navigationError),
      withLatestFrom(this._query$),
      map(([, query]): BookQuery => query),
    ),
  ).pipe(
    switchMap((query: BookQuery): Observable<BooksState> =>
      this._books.getBooks(query).pipe(
        map((books: BookSummary[]): BooksState => ({
          books,
          status: 'success',
          error: null,
        })),
        catchError((): Observable<BooksState> =>
          of({ books: [], status: 'error', error: LOAD_ERROR }),
        ),
        startWith(this.InitialBooks),
      ),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  // State
  protected readonly books: Signal<BooksState> = toSignal(this._books$, {
    initialValue: this.InitialBooks,
  });
  protected readonly restart: Signal<RestartState | null> = toSignal(this._restart$, {
    initialValue: null,
  });

  // Selectors
  protected readonly cards: Signal<BookCard[]> = computed(() =>
    this.books().books.map((book: BookSummary): BookCard => ({
      book,
      difficulty: DIFFICULTY_OPTIONS.find((option) => option.value === book.difficulty)!,
    })),
  );

  // Outputs
  public readonly booksChange = outputFromObservable(this._books$);
  //   this._books$.pipe(
  //     map((books: BooksState): LibraryState => ({
  //       count: books.books.length,
  //       ...books,
  //     })),
  //   ),
  // );
}
