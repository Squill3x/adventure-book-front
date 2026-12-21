import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { delay, map, Observable, of, throwError } from 'rxjs';
import { Book, BookSection, Difficulty } from '../model/book.model';

type MockBook = Omit<Book, 'begin' | 'chapters' | 'endings'> & { sections: BookSection[] };

const MOCK_BOOK_DATA: MockBook[] = [
  {
    id: 'crystal-caverns',
    title: 'The Crystal Caverns',
    author: 'Evelyn Stormrider',
    difficulty: 'EASY',
    sections: [
      {
        id: 1,
        text: 'You stand at the entrance of the legendary Crystal Caverns. A cold breeze carries whispers from the darkness below. A broken rope bridge leads into the depths.',
        type: 'BEGIN',
        options: [
          {
            description: 'Cross the rope bridge carefully',
            gotoId: 100,
          },
          {
            description: 'Search the rocky walls for another path',
            gotoId: 20,
          },
        ],
      },
      {
        id: 20,
        text: "Your hands brush against the cold stone until you find a hidden crevice leading downward. It's dark, but you hear faint dripping water.",
        type: 'NODE',
        options: [
          {
            description: 'Enter the crevice',
            gotoId: 200,
            consequence: {
              type: 'LOSE_HEALTH',
              value: '4',
              text: 'You scrape your shoulder squeezing through the narrow gap.',
            },
          },
          {
            description: 'Return to the entrance',
            gotoId: 1,
          },
        ],
      },
      {
        id: 100,
        text: 'The bridge creaks under your weight. Halfway across, a plank snaps beneath your foot!',
        type: 'NODE',
        options: [
          {
            description: 'Hold on tightly and crawl across',
            gotoId: 300,
          },
          {
            description: 'Try to jump to the other side',
            gotoId: 400,
            consequence: {
              type: 'LOSE_HEALTH',
              value: '7',
              text: 'You land hard and twist your ankle.',
            },
          },
        ],
      },
      {
        id: 200,
        text: 'You emerge into a glittering chamber filled with glowing crystals. At the center lies a pedestal holding an ancient gemstone.',
        type: 'NODE',
        options: [
          {
            description: 'Take the gemstone',
            gotoId: 500,
          },
          {
            description: 'Inspect the walls carefully',
            gotoId: 600,
          },
        ],
      },
      {
        id: 300,
        text: 'You crawl to safety on the other side, breathing heavily. A winding path descends deeper into the cavern.',
        type: 'NODE',
        options: [
          {
            description: 'Follow the path downward',
            gotoId: 600,
          },
          {
            description: 'Rest and recover your strength',
            gotoId: 700,
            consequence: {
              type: 'GAIN_HEALTH',
              value: '3',
              text: 'You feel slightly better after resting.',
            },
          },
        ],
      },
      {
        id: 400,
        text: "You barely make the jump, but the rope bridge collapses behind you. There's no turning back now.",
        type: 'NODE',
        options: [
          {
            description: 'Continue deeper into the cavern',
            gotoId: 600,
          },
        ],
      },
      {
        id: 500,
        text: 'The moment you touch the gemstone, the chamber begins to shake violently. A secret door opens to reveal a hidden passage.',
        type: 'NODE',
        options: [
          {
            description: 'Enter the hidden passage',
            gotoId: 800,
          },
          {
            description: 'Drop the gemstone and run back',
            gotoId: 200,
          },
        ],
      },
      {
        id: 600,
        text: 'You reach a vast underground lake glowing with bioluminescent crystals. A small boat waits at the shore.',
        type: 'NODE',
        options: [
          {
            description: 'Take the boat across the lake',
            gotoId: 900,
          },
          {
            description: 'Swim across',
            gotoId: 1000,
            consequence: {
              type: 'LOSE_HEALTH',
              value: '5',
              text: 'The freezing water chills you to the bone.',
            },
          },
        ],
      },
      {
        id: 700,
        text: 'After a short rest, you feel strong enough to continue your journey.',
        type: 'NODE',
        options: [
          {
            description: 'Head toward the underground lake',
            gotoId: 600,
          },
        ],
      },
      {
        id: 800,
        text: 'The hidden passage leads to a giant crystal throne room, where an ancient spirit awaits.',
        type: 'END',
      },
      {
        id: 900,
        text: 'The boat carries you safely across, but you sense something massive moving in the depths below.',
        type: 'NODE',
        options: [
          {
            description: 'Ignore it and continue forward',
            gotoId: 800,
          },
          {
            description: 'Investigate the movement',
            gotoId: 666,
          },
        ],
      },
      {
        id: 1000,
        text: 'You manage to swim across, shivering but alive. The glowing crystals ahead light your way to a massive door.',
        type: 'END',
      },
      {
        id: 666,
        text: 'The lake opens into a dark passage that leads nowhere.',
        type: 'NODE',
        options: [{ description: 'Return to the underground lake', gotoId: 600 }],
      },
    ],
    description:
      'Descend into a network of crystal caves where every choice, from a broken bridge to a glowing gemstone, shapes your fate.',
    tags: ['Fantasy', 'Underground', 'Crystals'],
  },
  {
    id: 'jade-sea',
    title: 'Pirates of the Jade Sea',
    author: 'Captain Blackwater',
    difficulty: 'MEDIUM',
    description:
      'Sail the treacherous Jade Sea, where pirate tales and ancient treasure maps lead the bold into storms and secrets.',
    tags: ['Pirates', 'Ocean', 'Treasure'],
    sections: [
      {
        id: 1,
        text: 'Salt wind fills your sails as the Jade Sea opens before you. Your crew awaits your orders at the helm.',
        type: 'BEGIN',
        options: [
          {
            description: 'Chart a course for Skull Reef',
            gotoId: 2,
          },
          {
            description: 'Follow the merchant fleet',
            gotoId: 3,
          },
        ],
      },
      {
        id: 2,
        text: 'Jagged rocks tear at the horizon. A cannonball whistles past your mast.',
        type: 'NODE',
        options: [
          {
            description: 'Return fire',
            gotoId: 4,
            consequence: {
              type: 'LOSE_HEALTH',
              value: '3',
              text: 'A splinter slices your arm in the exchange.',
            },
          },
          {
            description: 'Run for open water',
            gotoId: 3,
          },
        ],
      },
      {
        id: 3,
        text: 'A lone merchant ship drifts with its sails slack, its deck strangely quiet.',
        type: 'NODE',
        options: [
          {
            description: 'Board her',
            gotoId: 4,
          },
          {
            description: 'Sail on',
            gotoId: 5,
          },
        ],
      },
      {
        id: 4,
        text: "In the captain's cabin you find a map marked with a single glittering X.",
        type: 'NODE',
        options: [
          {
            description: 'Follow the map',
            gotoId: 6,
          },
          {
            description: 'Burn it and sail home',
            gotoId: 5,
            consequence: {
              type: 'GAIN_HEALTH',
              value: '2',
              text: 'A calm night restores your strength.',
            },
          },
        ],
      },
      {
        id: 5,
        text: 'You return to port with a modest haul and a tale worth telling.',
        type: 'END',
      },
      {
        id: 6,
        text: 'The map leads to a hidden cove. A chest of jade glimmers beneath the tide.',
        type: 'END',
      },
    ],
  },
  {
    id: 'last-wizards-tower',
    title: "The Last Wizard's Tower",
    author: 'Sage Moonshadow',
    difficulty: 'HARD',
    description:
      "The realm's last wizard has vanished, leaving behind a tower of traps, riddles and a terrible curse spreading across the land.",
    tags: ['Wizards', 'Magic', 'Tower'],
    sections: [
      {
        id: 1,
        text: 'The tower looms over a withered valley. Its great door stands slightly ajar.',
        type: 'BEGIN',
        options: [
          {
            description: 'Push through the door',
            gotoId: 2,
          },
          {
            description: 'Climb the outer wall',
            gotoId: 3,
            consequence: {
              type: 'LOSE_HEALTH',
              value: '4',
              text: 'Crumbling stone gives way beneath your hands.',
            },
          },
        ],
      },
      {
        id: 2,
        text: 'A spiral staircase winds upward, lit by floating blue flames.',
        type: 'NODE',
        options: [
          {
            description: 'Climb the stairs',
            gotoId: 4,
          },
          {
            description: 'Examine the flames',
            gotoId: 5,
            consequence: {
              type: 'LOSE_HEALTH',
              value: '3',
              text: 'The flames lash out and scorch your hand.',
            },
          },
        ],
      },
      {
        id: 3,
        text: 'A narrow window leads into a dusty library full of whispering books.',
        type: 'NODE',
        options: [
          {
            description: 'Read the glowing tome',
            gotoId: 5,
          },
          {
            description: 'Slip down to the stairs',
            gotoId: 2,
          },
        ],
      },
      {
        id: 4,
        text: "At the top, the wizard's study. A cracked crystal ball shows the curse's source.",
        type: 'NODE',
        options: [
          {
            description: 'Shatter the crystal ball',
            gotoId: 6,
            consequence: {
              type: 'LOSE_HEALTH',
              value: '6',
              text: 'The backlash tears through you.',
            },
          },
          {
            description: 'Recite the counter-spell',
            gotoId: 7,
          },
        ],
      },
      {
        id: 5,
        text: 'The tome reveals a counter-spell hidden in a riddle.',
        type: 'NODE',
        options: [
          {
            description: 'Climb to the study',
            gotoId: 4,
          },
        ],
      },
      {
        id: 6,
        text: 'The curse breaks, but at a terrible price. The valley is silent once more.',
        type: 'END',
      },
      {
        id: 7,
        text: 'The counter-spell lifts the curse, and green returns to the valley.',
        type: 'END',
      },
    ],
  },
];

export const MOCK_BOOKS: Book[] = MOCK_BOOK_DATA.map(({ sections, ...book }: MockBook): Book => {
  const begin = sections.find((section: BookSection): boolean => section.type === 'BEGIN');
  if (!begin) {
    throw new Error(`Book "${book.id}" has no beginning section`);
  }
  return {
    ...book,
    begin,
    chapters: sections.length,
    endings: sections.filter((section: BookSection): boolean => section.type === 'END').length,
  };
});

export interface BookQuery {
  readonly query: string;
  readonly difficulties: readonly Difficulty[];
  readonly tags: readonly string[];
}

/**
 * GET /books?query=dragon&difficulties=EASY&difficulties=HARD&tags=magic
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

const matches =
  ({ query, difficulties, tags }: BookQuery) =>
  (book: Book): boolean => {
    const needle: string = query.toLowerCase();
    return (
      (difficulties.length === 0 || difficulties.includes(book.difficulty)) &&
      (tags.length === 0 ||
        tags.some((tag: string): boolean => book.tags?.includes(tag) ?? false)) &&
      (needle === '' ||
        [book.title, book.author, book.description ?? '', ...(book.tags ?? [])].some(
          (text: string): boolean => text.toLowerCase().includes(needle),
        ))
    );
  };

@Injectable({ providedIn: 'root' })
export class BookService {
  getBooks(query: BookQuery): Observable<Book[]> {
    // this._http.get<Book[]>('/api/v1/books', { params: toHttpParams(query) })
    return of(MOCK_BOOKS.filter(matches(query))).pipe(delay(400));
  }

  getTags(): Observable<string[]> {
    // this._http.get<string[]>('/api/v1/books/tags')
    const tags: string[] = [
      ...new Set(MOCK_BOOKS.flatMap((book: Book): string[] => book.tags ?? [])),
    ];
    return of(tags.sort()).pipe(delay(200));
  }

  getBook(id: string): Observable<Book> {
    const book: Book | undefined = MOCK_BOOKS.find((b: Book): boolean => b.id === id);
    return book ? of(book).pipe(delay(200)) : throwError(() => new Error(`Book "${id}" not found`));
  }

  getSection(bookId: string, decisions: readonly number[]): Observable<BookSection> {
    // this._http.get<BookSection>(`/api/v1/books/${bookId}/sections?p=${path.join(',')}`)
    const path = [...decisions];
    const mockBook = MOCK_BOOK_DATA.find((book: MockBook): boolean => book.id === bookId);
    if (!mockBook) {
      return throwError(() => new Error(`Book "${bookId}" not found`));
    }

    return this.getBook(bookId).pipe(
      map((book: Book): BookSection => {
        let current = book.begin;
        for (const destination of path) {
          if (
            current.type === 'END' ||
            !current.options?.some((option) => option.gotoId === destination)
          ) {
            throw new Error(
              `Section ${destination} is not a valid choice from section ${current.id}`,
            );
          }
          const next = mockBook.sections.find((section: BookSection) => section.id === destination);
          if (!next) {
            throw new Error(`Section ${destination} not found in book "${bookId}"`);
          }
          current = next;
        }
        return current;
      }),
    );
  }
}
