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

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly _http: HttpClient = inject(HttpClient);

  //  GET /books?query=dragon&difficulties=EASY&difficulties=HARD&tags=magic,tower
  getBooks(bookQuery: BookQuery): Observable<BookSummary[]> {
    const { query, difficulties, tags } = bookQuery;
    const params = new HttpParams({
      fromObject: {
        ...(query ? { query } : {}),
        ...(difficulties.length ? { difficulties: [...difficulties] } : {}),
        ...(tags.length ? { tags: [...tags] } : {}),
      },
    });
    return this._http.get<BookSummary[]>('/books', { params });
  }

  getTags(): Observable<string[]> {
    return this._http.get<string[]>('/books/tags');
  }

  getBook(id: string): Observable<Book> {
    return this._http.get<Book>(`/books/${encodeURIComponent(id)}`);
  }

  getHealth(bookId: string): Observable<BookHealthResponse> {
    return this._http.get<BookHealthResponse>(`/books/${encodeURIComponent(bookId)}/health`);
  }

  chooseOption(
    bookId: string,
    sectionId: string,
    optionId: number,
  ): Observable<UserBookSectionResponse> {
    return this._http.post<UserBookSectionResponse>(
      `/books/${encodeURIComponent(bookId)}/sections/${encodeURIComponent(sectionId)}/choice`,
      { optionId },
    );
  }
}
