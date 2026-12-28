import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, Subject } from 'rxjs';

import { BookQuery } from '../../services/book.service';
import {
  BookCardListComponent,
  BooksState,
} from '../components/book-card-list/book-card-list.component';
import { BookFiltersComponent } from '../components/book-filters/book-filters.component';
import { FeatureState } from '../../model/state.model';

export interface LibraryState extends FeatureState {
  count: number;
}

@Component({
  selector: 'advbk-home',
  imports: [BookFiltersComponent, BookCardListComponent],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly InitialLibrary: LibraryState = {
    count: 0,
    status: 'loading',
    error: null,
  };

  // Inputs
  // Actions
  protected readonly library$ = new Subject<BooksState>();

  // Sources
  private readonly _library$ = this.library$.pipe(
    map((books: BooksState): LibraryState => ({
      count: books.books.length,
      ...books,
    })),
  );

  // State
  protected readonly query = signal<BookQuery>({ query: '', difficulties: [], tags: [] });
  protected readonly library = toSignal(this._library$, {
    initialValue: this.InitialLibrary,
  });

  // Selectors
  // Outputs
}
