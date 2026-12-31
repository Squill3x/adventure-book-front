import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  InputSignal,
  output,
  Signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { BookSummary } from '../../../model/book.model';
import { DIFFICULTY_OPTIONS, DifficultyOption } from '../book-filters/book-filters.component';
import { Fields, State } from '../../../model/state.model';
import { RestartState } from '../../home/home.component';

interface BookCard {
  book: BookSummary;
  difficulty: DifficultyOption;
}

export type BooksState = State<
  Fields<{
    success: { readonly books: BookSummary[] };
    loading: object;
    error: { readonly error: string };
  }>
>;

@Component({
  selector: 'advbk-book-card-list',
  imports: [RouterLink, ButtonDirective, CardModule, MessageModule, SkeletonModule, TagModule],
  templateUrl: './book-card-list.component.html',
  host: { class: 'block w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookCardListComponent {
  // Inputs
  public readonly books: InputSignal<BooksState> = input.required<BooksState>();
  public readonly restart: InputSignal<RestartState | null> = input<RestartState | null>(null);

  // Actions

  // Sources

  // State

  // Selectors
  protected readonly cards: Signal<BookCard[]> = computed(() => {
    const state = this.books();
    if (state.status !== 'success') {
      return [];
    }
    return state.books.map((book: BookSummary): BookCard => ({
      book,
      difficulty: DIFFICULTY_OPTIONS.find((option) => option.value === book.difficulty)!,
    }));
  });

  // Outputs
  public readonly restartChange = output<BookSummary>();
}
