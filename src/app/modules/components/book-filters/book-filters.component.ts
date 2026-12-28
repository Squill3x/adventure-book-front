import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { outputFromObservable, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { catchError, distinctUntilChanged, map, merge, of, scan, startWith, Subject } from 'rxjs';
import { Difficulty } from '../../../model/book.model';
import { FeatureState } from '../../../model/state.model';
import { BookQuery, BookService } from '../../../services/book.service';
import { BookSearchComponent } from '../book-search/book-search.component';

interface TagsState extends FeatureState {
  tags: string[];
}

export interface BooksFilters {
  query: string;
  difficulties: Difficulty[];
  tags: string[];
}

export interface DifficultyOption {
  value: Difficulty;
  label: string;
  severity: 'success' | 'warn' | 'danger';
}

export interface ToggleChange<T> {
  value: T;
  checked: boolean;
}

export const DIFFICULTY_OPTIONS: readonly DifficultyOption[] = [
  { value: 'EASY', label: 'Easy', severity: 'success' },
  { value: 'MEDIUM', label: 'Medium', severity: 'warn' },
  { value: 'HARD', label: 'Hard', severity: 'danger' },
];

type FilterReducer = (filters: BooksFilters) => BooksFilters;

function toggleIn<T>(list: readonly T[], value: T, checked: boolean): T[] {
  return checked
    ? [...list.filter((item: T): boolean => item !== value), value]
    : list.filter((item: T): boolean => item !== value);
}

const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((value: string, index: number): boolean => value === b[index]);

const toBookQuery = ({ query, difficulties, tags }: BooksFilters): BookQuery => ({
  query: query.trim(),
  difficulties: [...difficulties].sort(),
  tags: [...tags].sort(),
});

export const isSameQuery = (a: BookQuery, b: BookQuery): boolean =>
  a.query === b.query && sameList(a.difficulties, b.difficulties) && sameList(a.tags, b.tags);

@Component({
  selector: 'advbk-book-filters',
  imports: [FormsModule, ButtonDirective, SkeletonModule, ToggleButtonModule, BookSearchComponent],
  templateUrl: './book-filters.component.html',
  host: { class: 'flex w-full flex-col items-center' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookFiltersComponent {
  private readonly _books = inject(BookService);

  private readonly InitialTags: TagsState = { tags: [], status: 'loading', error: null };
  private readonly InitialFilters: BooksFilters = { query: '', difficulties: [], tags: [] };

  // Actions
  protected readonly search$ = new Subject<string>();
  protected readonly tagToggle$ = new Subject<ToggleChange<string>>();
  protected readonly difficultyToggle$ = new Subject<ToggleChange<Difficulty>>();
  protected readonly clearFilters$ = new Subject<void>();

  // Sources

  // State
  protected readonly filters: Signal<BooksFilters> = toSignal(
    merge(
      this.search$.pipe(map((query): FilterReducer => (filters) => ({ ...filters, query }))),
      this.difficultyToggle$.pipe(
        map(({ value, checked }): FilterReducer => (filters) => ({
          ...filters,
          difficulties: toggleIn(filters.difficulties, value, checked),
        })),
      ),
      this.tagToggle$.pipe(
        map(({ value, checked }): FilterReducer => (filters) => ({
          ...filters,
          tags: toggleIn(filters.tags, value, checked),
        })),
      ),
      this.clearFilters$.pipe(map((): FilterReducer => () => this.InitialFilters)),
    ).pipe(
      scan((filters, reduce) => reduce(filters), this.InitialFilters),
      startWith(this.InitialFilters),
    ),
    { requireSync: true },
  );

  protected readonly tagsState: Signal<TagsState> = toSignal(
    this._books.getTags().pipe(
      map((tags): TagsState => ({ tags, status: 'success', error: null })),
      catchError(() => of<TagsState>({ tags: [], status: 'error', error: 'Could not load tags.' })),
      startWith(this.InitialTags),
    ),
    { requireSync: true },
  );

  protected readonly difficulties = DIFFICULTY_OPTIONS;

  // Selectors
  protected readonly hasFilters = computed(() => {
    const { query, difficulties, tags } = this.filters();
    return query.trim() !== '' || difficulties.length > 0 || tags.length > 0;
  });

  // Outputs
  public readonly queryChange = outputFromObservable(
    toObservable(this.filters).pipe(map(toBookQuery), distinctUntilChanged(isSameQuery)),
  );
}
