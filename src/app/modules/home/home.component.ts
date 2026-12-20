import { ChangeDetectionStrategy, Component, Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  distinctUntilChanged,
  map,
  merge,
  of,
  scan,
  skip,
  startWith,
  switchMap,
  take,
} from 'rxjs';
import { FeatureState } from '../../model/state.model';
import { Book, Difficulty } from '../../model/book.model';
import { BookQuery, BookService } from '../../services/book.service';

export type TagSeverity = 'success' | 'warn' | 'danger';

export interface BookFilters {
  query: string;
  difficulties: Difficulty[];
  tags: string[];
}

export interface BooksSlice {
  books: Book[];
  state: FeatureState;
}

export interface BookCard {
  book: Book;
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

type FilterReducer = (filters: BookFilters) => BookFilters;

type TagsState =
  { status: 'loading' } | { status: 'success'; tags: string[] } | { status: 'error' };

function toggleIn<T>(list: readonly T[], value: T, checked: boolean): T[] {
  return checked
    ? [...list.filter((item: T): boolean => item !== value), value]
    : list.filter((item: T): boolean => item !== value);
}

const INITIAL_FILTERS: BookFilters = { query: '', difficulties: [], tags: [] };
const INITIAL_SLICE: BooksSlice = { books: [], state: { status: 'loading', error: null } };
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
const toBookQuery = ({ query, difficulties, tags }: BookFilters): BookQuery => ({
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

  // Actions
  protected readonly search$: Subject<string> = new Subject<string>();
  protected readonly difficultyToggle$: Subject<ToggleChange<Difficulty>> = new Subject<
    ToggleChange<Difficulty>
  >();
  protected readonly tagToggle$: Subject<ToggleChange<string>> = new Subject<
    ToggleChange<string>
  >();
  protected readonly clearFilters$: Subject<void> = new Subject<void>();

  // Sources
  private readonly _filters$: Observable<BookFilters> = merge(
    this.search$.pipe(
      map((query: string): FilterReducer => (filters: BookFilters): BookFilters => ({
        ...filters,
        query,
      })),
    ),
    this.difficultyToggle$.pipe(
      map(
        ({ value, checked }: ToggleChange<Difficulty>): FilterReducer =>
          (filters: BookFilters): BookFilters => ({
            ...filters,
            difficulties: toggleIn(filters.difficulties, value, checked),
          }),
      ),
    ),
    this.tagToggle$.pipe(
      map(
        ({ value, checked }: ToggleChange<string>): FilterReducer =>
          (filters: BookFilters): BookFilters => ({
            ...filters,
            tags: toggleIn(filters.tags, value, checked),
          }),
      ),
    ),
    this.clearFilters$.pipe(map((): FilterReducer => (): BookFilters => INITIAL_FILTERS)),
  ).pipe(
    scan(
      (filters: BookFilters, reduce: FilterReducer): BookFilters => reduce(filters),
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
  );

  private readonly _slice$: Observable<BooksSlice> = this._query$.pipe(
    switchMap((query: BookQuery): Observable<BooksSlice> =>
      this._bookService.getBooks(query).pipe(
        map((books: Book[]): BooksSlice => ({ books, state: { status: 'success', error: null } })),
        catchError((): Observable<BooksSlice> =>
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
    const { query, difficulties, tags }: BookFilters = this.filters();
    return query.trim() !== '' || difficulties.length > 0 || tags.length > 0;
  });

  protected readonly cards: Signal<BookCard[]> = computed((): BookCard[] =>
    this.slice().books.map((book: Book): BookCard => {
      const option: DifficultyOption = DIFFICULTY_OPTIONS.find(
        (o: DifficultyOption): boolean => o.value === book.difficulty,
      )!;
      return {
        book,
        difficultyLabel: option.label,
        severity: option.severity,
        chapters: book.sections.length,
        endings: book.sections.filter((section): boolean => section.type === 'END').length,
      };
    }),
  );

  // State
  protected readonly slice: Signal<BooksSlice> = toSignal(this._slice$, { requireSync: true });
  protected readonly filters: Signal<BookFilters> = toSignal(this._filters$, { requireSync: true });
  protected readonly tagsState: Signal<TagsState> = toSignal(this._tags$, {
    initialValue: { status: 'loading' },
  });
  protected readonly difficulties: readonly DifficultyOption[] = DIFFICULTY_OPTIONS;
  protected readonly skeletons: readonly number[] = [1, 2, 3];
}
