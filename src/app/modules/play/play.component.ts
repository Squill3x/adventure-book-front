import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import {
  catchError,
  distinctUntilChanged,
  exhaustMap,
  map,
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

import { Book, BookSection } from '../../model/book.model';
import { BookService } from '../../services/book.service';

interface PlayState {
  loading: boolean;
  book: Book | null;
  section: BookSection | null;
  error: string | null;
}

const INITIAL_STATE: PlayState = { loading: true, book: null, section: null, error: null };
const BOOK_ERROR = 'Could not load this adventure. Please return to the library and try again.';
const SECTION_ERROR = 'Could not load the next section. Please try that choice again.';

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

  // Sources
  private readonly _play$: Observable<PlayState> = this._route.paramMap.pipe(
    map((params: ParamMap): string | null => params.get('id')),
    distinctUntilChanged(),
    switchMap((id: string | null): Observable<PlayState> => {
      if (!id) {
        return of({ loading: false, book: null, section: null, error: BOOK_ERROR });
      }

      return this._books.getBook(id).pipe(
        switchMap((book: Book): Observable<PlayState> => {
          let section: BookSection = book.begin;
          let decisions: number[] = [];

          return this.choose$.pipe(
            exhaustMap((destination: number): Observable<PlayState> => {
              const nextDecisions = [...decisions, destination];

              return this._books.getSection(book.id, nextDecisions).pipe(
                map((nextSection: BookSection): PlayState => {
                  decisions = nextDecisions;
                  section = nextSection;
                  return { loading: false, book, section, error: null };
                }),
                catchError((): Observable<PlayState> =>
                  of({ loading: false, book, section, error: SECTION_ERROR }),
                ),
                startWith<PlayState>({ loading: true, book, section, error: null }),
              );
            }),
            startWith<PlayState>({ loading: false, book, section, error: null }),
          );
        }),
        catchError((): Observable<PlayState> =>
          of({ loading: false, book: null, section: null, error: BOOK_ERROR }),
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
}
