import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Book,
  BookHealthResponse,
  BookSummary,
  Difficulty,
  UserBookSectionResponse,
} from '../model/book.model';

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

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly _http: HttpClient = inject(HttpClient);

  getBooks(query: BookQuery): Observable<BookSummary[]> {
    return this._http.get<BookSummary[]>('/api/v1/books', { params: toHttpParams(query) });
  }

  getTags(): Observable<string[]> {
    return this._http.get<string[]>('/api/v1/books/tags');
  }

  getBook(id: string): Observable<Book> {
    return this._http.get<Book>(`/api/v1/books/${id}`);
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
