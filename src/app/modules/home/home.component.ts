import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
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
  take,
  timeout,
  withLatestFrom,
} from 'rxjs';

import { BookSummary } from '../../model/book.model';
import { BookQuery, BookService } from '../../services/book.service';
import { BookCountComponent } from '../components/book-count/book-count.component';
import {
  BookCardListComponent,
  BooksState,
} from '../components/book-card-list/book-card-list.component';
import {
  BookFiltersComponent,
  TagsState,
  isSameQuery,
} from '../components/book-filters/book-filters.component';
import { Fields, State } from '../../model/state.model';
import { environment } from '../../../environments/environment';

export type RestartState = State<
  Fields<{
    success: { readonly bookId: string; readonly navigationError: false };
    loading: { readonly bookId: string; readonly navigationError: false };
    error: {
      readonly bookId: string;
      readonly navigationError: boolean;
      readonly error: string;
    };
    idle: object;
  }>
>;

const TAGS_ERROR = 'Could not load tags.';
const BOOKS_ERROR = 'Could not load the adventures. Please try again.';
const RESTART_ERROR = 'Could not restart this adventure. Please try again.';
const NAVIGATION_ERROR =
  'The adventure was restarted but could not be opened. Please open it from the library.';

@Component({
  selector: 'advbk-home',
  imports: [BookCountComponent, BookFiltersComponent, BookCardListComponent],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly _books = inject(BookService);
  private readonly _router = inject(Router);

  private readonly InitialBooks: BooksState = {
    status: 'loading',
  };

  private readonly InitialTags: TagsState = {
    status: 'loading',
  };

  private readonly InitialRestart: RestartState = {
    status: 'idle',
  };

  // Inputs
  // Actions
  protected readonly restart$ = new Subject<BookSummary>();
  protected readonly query$ = new Subject<BookQuery>(); // { query: '', difficulties: [], tags: [] }

  // Sources
  private readonly _query$ = this.query$.pipe(
    // toObservable(this.query)
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _tags$: Observable<TagsState> = this._books.getTags().pipe(
    map((tags): TagsState => ({ tags, status: 'success' })),
    catchError((): Observable<TagsState> => of({ status: 'error', error: TAGS_ERROR })),
    startWith(this.InitialTags),
  );

  private readonly _restart$: Observable<RestartState> = this.restart$.pipe(
    exhaustMap((book: BookSummary): Observable<RestartState> =>
      this._books.chooseOption(book.id, 'restart', -1).pipe(
        timeout(environment.timeout),
        take(1),
        switchMap((): Observable<RestartState> =>
          defer(() => from(this._router.navigate(['/play', book.id]))).pipe(
            timeout(environment.timeout),
            take(1),
            map((navigated: boolean): RestartState =>
              navigated
                ? {
                    status: 'success',
                    bookId: book.id,
                    navigationError: false,
                  }
                : {
                    status: 'error',
                    error: NAVIGATION_ERROR,
                    bookId: book.id,
                    navigationError: true,
                  },
            ),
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
          bookId: book.id,
          navigationError: false,
        }),
      ),
    ),
    startWith(this.InitialRestart),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _books$: Observable<BooksState> = merge(
    this._query$.pipe(distinctUntilChanged(isSameQuery)),
    this._restart$.pipe(
      filter(
        (restart: RestartState): boolean => restart.status === 'error' && restart.navigationError,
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
        })),
        catchError((): Observable<BooksState> =>
          of({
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
  protected readonly restart: Signal<RestartState> = toSignal(this._restart$, {
    initialValue: this.InitialRestart,
  });

  // Outputs
}
