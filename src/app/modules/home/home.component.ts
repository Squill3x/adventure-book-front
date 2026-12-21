import { ChangeDetectionStrategy, Component, Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { ToggleButtonModule } from 'primeng/togglebutton';
import {
  Observable,
  Subject,
  catchError,
  connect,
  debounceTime,
  defer,
  distinctUntilChanged,
  exhaustMap,
  filter,
  from,
  map,
  merge,
  of,
  scan,
  share,
  shareReplay,
  skip,
  startWith,
  switchMap,
  take,
  withLatestFrom,
} from 'rxjs';
import { FeatureState } from '../../model/state.model';
import { BookSummary, Difficulty } from '../../model/book.model';
import { BookQuery, BookService } from '../../services/book.service';

export type TagSeverity = 'success' | 'warn' | 'danger';

export interface BooksFilters {
  query: string;
  difficulties: Difficulty[];
  tags: string[];
}

export interface BooksState {
  books: BookSummary[];
  state: FeatureState;
}

export interface BookCard {
  book: BookSummary;
  difficultyLabel: string;
  severity: TagSeverity;
  chapters: number;
  endings: number;
}

export interface DifficultyOption {
  value: Difficulty;
  label: string;
  severity: TagSeverity;
}

export interface ToggleChange<T> {
  value: T;
  checked: boolean;
}

type FilterReducer = (filters: BooksFilters) => BooksFilters;

type TagsState =
  { status: 'loading' } | { status: 'success'; tags: string[] } | { status: 'error' };

type RestartState =
  | { status: 'idle' }
  | { status: 'loading' | 'success' | 'error' | 'navigation-error'; bookId: string };

function toggleIn<T>(list: readonly T[], value: T, checked: boolean): T[] {
  return checked
    ? [...list.filter((item: T): boolean => item !== value), value]
    : list.filter((item: T): boolean => item !== value);
}

const INITIAL_FILTERS: BooksFilters = { query: '', difficulties: [], tags: [] };
const INITIAL_SLICE: BooksState = { books: [], state: { status: 'loading', error: null } };
const DIFFICULTY_OPTIONS: readonly DifficultyOption[] = [
  { value: 'EASY', label: 'Easy', severity: 'success' },
  { value: 'MEDIUM', label: 'Medium', severity: 'warn' },
  { value: 'HARD', label: 'Hard', severity: 'danger' },
];

const SEARCH_DEBOUNCE_MS = 300;
const LOAD_ERROR = 'Could not load the adventures. Please try again.';

const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((value: string, index: number): boolean => value === b[index]);

/** Normalises the UI filters so whitespace or click order never trigger a new request. */
const toBookQuery = ({ query, difficulties, tags }: BooksFilters): BookQuery => ({
  query: query.trim(),
  difficulties: [...difficulties].sort(),
  tags: [...tags].sort(),
});

const isSameQuery = (a: BookQuery, b: BookQuery): boolean =>
  a.query === b.query && sameList(a.difficulties, b.difficulties) && sameList(a.tags, b.tags);

@Component({
  selector: 'advbk-home',
  imports: [
    FormsModule,
    RouterLink,
    ButtonDirective,
    CardModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    SkeletonModule,
    TagModule,
    ToggleButtonModule,
  ],
  templateUrl: './home.component.html',
  // host: { class: 'block min-h-dvh bg-parchment font-serif text-ink' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly _bookService: BookService = inject(BookService);
  private readonly _router: Router = inject(Router);

  // Actions
  protected readonly search$: Subject<string> = new Subject<string>();
  protected readonly difficultyToggle$: Subject<ToggleChange<Difficulty>> = new Subject<
    ToggleChange<Difficulty>
  >();
  protected readonly tagToggle$: Subject<ToggleChange<string>> = new Subject<
    ToggleChange<string>
  >();
  protected readonly clearFilters$: Subject<void> = new Subject<void>();
  protected readonly restart$: Subject<BookSummary> = new Subject<BookSummary>();

  // Sources
  private readonly _filters$: Observable<BooksFilters> = merge(
    this.search$.pipe(
      map((query: string): FilterReducer => (filters: BooksFilters): BooksFilters => ({
        ...filters,
        query,
      })),
    ),
    this.difficultyToggle$.pipe(
      map(
        ({ value, checked }: ToggleChange<Difficulty>): FilterReducer =>
          (filters: BooksFilters): BooksFilters => ({
            ...filters,
            difficulties: toggleIn(filters.difficulties, value, checked),
          }),
      ),
    ),
    this.tagToggle$.pipe(
      map(
        ({ value, checked }: ToggleChange<string>): FilterReducer =>
          (filters: BooksFilters): BooksFilters => ({
            ...filters,
            tags: toggleIn(filters.tags, value, checked),
          }),
      ),
    ),
    this.clearFilters$.pipe(map((): FilterReducer => (): BooksFilters => INITIAL_FILTERS)),
  ).pipe(
    scan(
      (filters: BooksFilters, reduce: FilterReducer): BooksFilters => reduce(filters),
      INITIAL_FILTERS,
    ),
    startWith(INITIAL_FILTERS),
  );

  private readonly _query$: Observable<BookQuery> = this._filters$.pipe(
    map(toBookQuery),
    // The first value (initial load) must not wait for the debounce.
    connect((shared$: Observable<BookQuery>): Observable<BookQuery> =>
      merge(shared$.pipe(take(1)), shared$.pipe(skip(1), debounceTime(SEARCH_DEBOUNCE_MS))),
    ),
    distinctUntilChanged(isSameQuery),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _restart$: Observable<RestartState> = this.restart$.pipe(
    exhaustMap((book: BookSummary): Observable<RestartState> =>
      this._bookService.chooseOption(book.id, 'restart', -1).pipe(
        switchMap((): Observable<RestartState> =>
          defer(() => from(this._router.navigate(['/play', book.id]))).pipe(
            map((navigated: boolean): RestartState => ({
              status: navigated ? 'success' : 'navigation-error',
              bookId: book.id,
            })),
            catchError((): Observable<RestartState> =>
              of({ status: 'navigation-error', bookId: book.id }),
            ),
          ),
        ),
        catchError((): Observable<RestartState> => of({ status: 'error', bookId: book.id })),
        startWith<RestartState>({ status: 'loading', bookId: book.id }),
      ),
    ),
    share(),
  );

  private readonly _slice$: Observable<BooksState> = merge(
    this._query$,
    this._restart$.pipe(
      filter((restart: RestartState): boolean => restart.status === 'navigation-error'),
      withLatestFrom(this._query$),
      map(([, query]: [RestartState, BookQuery]): BookQuery => query),
    ),
  ).pipe(
    switchMap((query: BookQuery): Observable<BooksState> =>
      this._bookService.getBooks(query).pipe(
        map((books: BookSummary[]): BooksState => ({
          books,
          state: { status: 'success', error: null },
        })),
        catchError((): Observable<BooksState> =>
          of({ books: [], state: { status: 'error', error: LOAD_ERROR } }),
        ),
        startWith(INITIAL_SLICE),
      ),
    ),
  );

  private readonly _tags$: Observable<TagsState> = this._bookService.getTags().pipe(
    map((tags: string[]): TagsState => ({ status: 'success', tags })),
    catchError((): Observable<TagsState> => of({ status: 'error' })),
  );

  // Selectors
  protected readonly booksLoading: Signal<boolean> = computed(
    (): boolean => this.slice().state.status === 'loading',
  );
  protected readonly booksError: Signal<string | null> = computed(
    (): string | null => this.slice().state.error,
  );
  protected readonly bookCount: Signal<number> = computed((): number => this.slice().books.length);

  protected readonly hasFilters: Signal<boolean> = computed((): boolean => {
    const { query, difficulties, tags }: BooksFilters = this.filters();
    return query.trim() !== '' || difficulties.length > 0 || tags.length > 0;
  });

  protected readonly cards: Signal<BookCard[]> = computed((): BookCard[] =>
    this.slice().books.map((book: BookSummary): BookCard => {
      const option: DifficultyOption = DIFFICULTY_OPTIONS.find(
        (o: DifficultyOption): boolean => o.value === book.difficulty,
      )!;
      return {
        book,
        difficultyLabel: option.label,
        severity: option.severity,
        chapters: book.chapters,
        endings: book.endings,
      };
    }),
  );

  // State
  protected readonly slice: Signal<BooksState> = toSignal(this._slice$, { requireSync: true });
  protected readonly filters: Signal<BooksFilters> = toSignal(this._filters$, {
    requireSync: true,
  });
  protected readonly tagsState: Signal<TagsState> = toSignal(this._tags$, {
    initialValue: { status: 'loading' },
  });
  protected readonly restartState: Signal<RestartState> = toSignal(this._restart$, {
    initialValue: { status: 'idle' },
  });
  protected readonly difficulties: readonly DifficultyOption[] = DIFFICULTY_OPTIONS;
}
