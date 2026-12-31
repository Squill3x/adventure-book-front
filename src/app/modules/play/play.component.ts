import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap } from '@angular/router';
import {
  catchError,
  distinctUntilChanged,
  exhaustMap,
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

import { Book, BookHealthResponse, UserBookSectionResponse } from '../../model/book.model';
import { BookService } from '../../services/book.service';
import { PlayHeaderComponent } from '../components/play-header/play-header.component';
import { PlaySectionComponent } from '../components/play-section/play-section.component';
import { Fields, State } from '../../model/state.model';

export type BookState = State<
  Fields<{
    success: { readonly book: Book };
    loading: object;
    error: { readonly error: string };
  }>
>;

export type ChoiceState = State<
  Fields<{
    idle: object;
    loading: { readonly progress?: UserBookSectionResponse };
    success: { readonly progress?: UserBookSectionResponse };
    error: { readonly progress?: UserBookSectionResponse; readonly error: string };
  }>
>;

export type HealthState = State<
  Fields<{
    success: { readonly data: BookHealthResponse };
    loading: object;
    error: { readonly error: string };
  }>
>;

const BOOK_ERROR = 'Could not load this adventure. Please return to the library and try again.';
const SECTION_ERROR = 'Could not load the next section. Please try that choice again.';
const RESTART_ERROR = 'Could not restart or reload this adventure. Please try again.';
const HEALTH_ERROR = 'Could not load health. Please try again.';

@Component({
  selector: 'advbk-play',
  imports: [PlayHeaderComponent, PlaySectionComponent],
  templateUrl: './play.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayComponent {
  private readonly _route: ActivatedRoute = inject(ActivatedRoute);
  private readonly _books: BookService = inject(BookService);

  private readonly InitialHealth: HealthState = { status: 'loading' };

  private readonly InitialBook: BookState = {
    status: 'loading',
  };

  private readonly InitialChoice: ChoiceState = {
    status: 'idle',
  };

  // Inputs

  // Actions
  protected readonly choice$: Subject<number> = new Subject<number>();
  protected readonly restart$: Subject<void> = new Subject<void>();
  private readonly _reloadBook$: Subject<string> = new Subject<string>();

  // Sources
  private readonly _id$: Observable<string | null> = this._route.paramMap.pipe(
    map((params: ParamMap): string | null => params.get('id')),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _book$: Observable<BookState> = merge(this._id$, this._reloadBook$).pipe(
    switchMap((id: string | null): Observable<BookState> => {
      if (!id) {
        return of({ status: 'error', error: BOOK_ERROR });
      }

      return this._books.getBook(id).pipe(
        map((book: Book): BookState => ({ status: 'success', book })),
        catchError((): Observable<BookState> => of({ status: 'error', error: BOOK_ERROR })),
        startWith(this.InitialBook),
      );
    }),
    takeUntilDestroyed(),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly _choice$: Observable<ChoiceState> = this._id$.pipe(
    switchMap((bookId: string | null): Observable<ChoiceState> => {
      let progress: UserBookSectionResponse | undefined;

      return merge(
        this.choice$.pipe(map((optionId) => ({ type: 'choice' as const, optionId }))),
        this.restart$.pipe(map(() => ({ type: 'restart' as const }))),
      ).pipe(
        withLatestFrom(this._book$),
        exhaustMap(([action, bookState]): Observable<ChoiceState> => {
          if (action.type === 'restart') {
            return this._books.chooseOption(bookId ?? '', 'restart', -1).pipe(
              map((): ChoiceState => {
                progress = undefined;
                if (bookId) {
                  this._reloadBook$.next(bookId);
                }
                return { status: 'success' };
              }),
              catchError((): Observable<ChoiceState> =>
                of({
                  status: 'error',
                  ...(progress ? { progress } : {}),
                  error: RESTART_ERROR,
                }),
              ),
              startWith<ChoiceState>({
                status: 'loading',
                ...(progress ? { progress } : {}),
              }),
            );
          }

          if (bookState.status !== 'success') {
            return of({
              status: 'loading',
              ...(progress ? { progress } : {}),
            });
          }

          const section = progress?.section ?? bookState.book.begin;
          return this._books.chooseOption(bookState.book.id, section.id, action.optionId).pipe(
            map((response: UserBookSectionResponse): ChoiceState => {
              if (!Number.isFinite(response.health)) {
                throw new Error('Invalid health returned for the selected choice');
              }
              progress = response;
              return { status: 'success', progress };
            }),
            catchError((): Observable<ChoiceState> =>
              of({
                status: 'error',
                ...(progress ? { progress } : {}),
                error: SECTION_ERROR,
              }),
            ),
            startWith<ChoiceState>({
              status: 'loading',
              ...(progress ? { progress } : {}),
            }),
          );
        }),
        startWith(this.InitialChoice),
      );
    }),
    takeUntilDestroyed(),
  );

  private readonly _health$: Observable<HealthState> = this._id$.pipe(
    switchMap((id: string | null): Observable<HealthState> => {
      if (!id) {
        return of({ status: 'error', error: HEALTH_ERROR });
      }

      return this._books.getHealth(id).pipe(
        map((data: BookHealthResponse): HealthState => {
          if (
            !Number.isFinite(data.health) ||
            !Number.isFinite(data.maxHealth) ||
            data.maxHealth <= 0
          ) {
            throw new Error('Invalid health returned for the adventure');
          }
          return { status: 'success', data };
        }),
        catchError((): Observable<HealthState> => of({ status: 'error', error: HEALTH_ERROR })),
        startWith<HealthState>(this.InitialHealth),
      );
    }),
    takeUntilDestroyed(),
  );

  // State
  protected readonly book: Signal<BookState> = toSignal(this._book$, {
    initialValue: this.InitialBook,
  });
  protected readonly choice: Signal<ChoiceState> = toSignal(this._choice$, {
    initialValue: this.InitialChoice,
  });
  protected readonly health: Signal<HealthState> = toSignal(this._health$, {
    initialValue: this.InitialHealth,
  });

  // Selectors
  // Outputs
}
