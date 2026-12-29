import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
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
  shareReplay,
  startWith,
  Subject,
  switchMap,
  withLatestFrom,
} from 'rxjs';

import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';

import { BookSummary } from '../../model/book.model';
import { BookQuery, BookService } from '../../services/book.service';
import {
  BookCardListComponent,
  BooksState,
} from '../components/book-card-list/book-card-list.component';
import {
  BookFiltersComponent,
  TagsState,
  isSameQuery,
} from '../components/book-filters/book-filters.component';
import { FeatureState } from '../../model/state.model';

export interface LibraryState extends FeatureState {
  count: number;
}

export interface RestartState extends FeatureState {
  bookId: string;
  navigationError: boolean;
}

const TAGS_ERROR = 'Could not load tags.';
const BOOKS_ERROR = 'Could not load the adventures. Please try again.';
const RESTART_ERROR = 'Could not restart this adventure. Please try again.';
const NAVIGATION_ERROR =
  'The adventure was restarted but could not be opened. Please open it from the library.';

@Component({
  selector: 'advbk-home',
  imports: [SkeletonModule, MessageModule, BookFiltersComponent, BookCardListComponent],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly _books = inject(BookService);
  private readonly _router = inject(Router);

  private readonly InitialBooks: BooksState = {
    books: [],
    status: 'loading',
    error: null,
  };

  private readonly InitialTags: TagsState = {
    tags: [],
    status: 'loading',
    error: null,
  };

  // Inputs
  // Actions
  protected readonly restart$ = new Subject<BookSummary>();
  protected readonly query = new Subject<BookQuery>(); // { query: '', difficulties: [], tags: [] }

  // Sources
  private readonly _query$ = this.query.pipe(
    // toObservable(this.query)
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _tags$: Observable<TagsState> = this._books.getTags().pipe(
    map((tags): TagsState => ({ tags, status: 'success', error: null })),
    catchError((): Observable<TagsState> => of({ tags: [], status: 'error', error: TAGS_ERROR })),
    startWith(this.InitialTags),
  );

  private readonly _restart$: Observable<RestartState | null> = this.restart$.pipe(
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
    startWith<RestartState | null>(null),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _books$: Observable<BooksState> = merge(
    this._query$.pipe(distinctUntilChanged(isSameQuery)),
    this._restart$.pipe(
      filter(
        (restart: RestartState | null): restart is RestartState =>
          restart !== null && restart.navigationError,
      ),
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
          of({
            books: [],
            status: 'error',
            error: BOOKS_ERROR,
          }),
        ),
        startWith(this.InitialBooks),
      ),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  // State
  protected readonly tags: Signal<TagsState> = toSignal(this._tags$, {
    initialValue: this.InitialTags,
  });
  protected readonly books: Signal<BooksState> = toSignal(this._books$, {
    initialValue: this.InitialBooks,
  });
  protected readonly restart: Signal<RestartState | null> = toSignal(this._restart$, {
    initialValue: null,
  });

  // Selectors
  protected readonly library = computed((): LibraryState => ({
    count: this.books().books.length,
    status: this.books().status,
    error: this.books().error,
  }));

  // Outputs
}
