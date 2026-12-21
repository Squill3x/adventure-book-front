import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Book, BookHealthResponse, Difficulty, UserBookSectionResponse } from '../model/book.model';

// type MockBook = Omit<Book, 'begin' | 'chapters' | 'endings'> & { sections: BookSection[] };

// export const MOCK_BOOKS: Book[] = MOCK_BOOK_DATA.map(({ sections, ...book }: MockBook): Book => {
//   const begin = sections.find((section: BookSection): boolean => section.type === 'BEGIN');
//   if (!begin) {
//     throw new Error(`Book "${book.id}" has no beginning section`);
//   }
//   return {
//     ...book,
//     begin,
//     chapters: sections.length,
//     endings: sections.filter((section: BookSection): boolean => section.type === 'END').length,
//   };
// });

export interface BookQuery {
  readonly query: string;
  readonly difficulties: readonly Difficulty[];
  readonly tags: readonly string[];
}

/**
 * GET /books?query=dragon&difficulties=EASY&difficulties=HARD&tags=magic,tower
 * Empty fields are left out, arrays repeat the key.
 */
export const toHttpParams = ({ query, difficulties, tags }: BookQuery): HttpParams =>
  new HttpParams({
    fromObject: {
      ...(query ? { query } : {}),
      ...(difficulties.length ? { difficulties: [...difficulties] } : {}),
      ...(tags.length ? { tags: [...tags] } : {}),
    },
  });

// const matches =
//   ({ query, difficulties, tags }: BookQuery) =>
//   (book: Book): boolean => {
//     const needle: string = query.toLowerCase();
//     return (
//       (difficulties.length === 0 || difficulties.includes(book.difficulty)) &&
//       (tags.length === 0 ||
//         tags.some((tag: string): boolean => book.tags?.includes(tag) ?? false)) &&
//       (needle === '' ||
//         [book.title, book.author, book.description ?? '', ...(book.tags ?? [])].some(
//           (text: string): boolean => text.toLowerCase().includes(needle),
//         ))
//     );
//   };

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly _http: HttpClient = inject(HttpClient);

  getBooks(query: BookQuery): Observable<Book[]> {
    return this._http.get<Book[]>('/api/v1/books', { params: toHttpParams(query) });
    // return of(MOCK_BOOKS.filter(matches(query))).pipe(delay(400));
  }

  getTags(): Observable<string[]> {
    return this._http.get<string[]>('/api/v1/books/tags');
    // const tags: string[] = [
    //   ...new Set(MOCK_BOOKS.flatMap((book: Book): string[] => book.tags ?? [])),
    // ];
    // return of(tags.sort()).pipe(delay(200));
  }

  getBook(id: string): Observable<Book> {
    return this._http.get<Book>(`/api/v1/books/${id}`);
    // const book: Book | undefined = MOCK_BOOKS.find((b: Book): boolean => b.id === id);
    // return book ? of(book).pipe(delay(200)) : throwError(() => new Error(`Book "${id}" not found`));
  }

  getHealth(bookId: string): Observable<BookHealthResponse> {
    return this._http.get<BookHealthResponse>(`/api/v1/books/${encodeURIComponent(bookId)}/health`);
  }

  chooseOption(
    bookId: string,
    sectionId: string,
    optionId: number,
  ): Observable<UserBookSectionResponse> {
    return this._http.post<UserBookSectionResponse>(
      `/api/v1/books/${encodeURIComponent(bookId)}/sections/${encodeURIComponent(sectionId)}/choice`,
      { optionId },
    );
  }
}
