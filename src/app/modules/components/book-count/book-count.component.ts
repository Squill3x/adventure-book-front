import { ChangeDetectionStrategy, Component, input, InputSignal } from '@angular/core';
import { MessageModule } from 'primeng/message';
import type { BooksState } from '../book-card-list/book-card-list.component';
import { BookCountLoadingComponent } from './book-count-loading/book-count-loading.component';

@Component({
  selector: 'advbk-book-count',
  imports: [MessageModule, BookCountLoadingComponent],
  templateUrl: './book-count.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookCountComponent {
  // Inputs
  public readonly books: InputSignal<BooksState> = input.required<BooksState>();

  // Actions

  // Sources

  // State

  // Selectors

  // Outputs
}
