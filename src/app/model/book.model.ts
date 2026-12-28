export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type SectionType = 'BEGIN' | 'NODE' | 'END';
export type ConsequenceType = 'LOSE_HEALTH' | 'GAIN_HEALTH';

export interface Consequence {
  id: number;
  type: ConsequenceType;
  value: string;
  text: string;
}

export interface BookOption {
  id: number;
  description: string;
  gotoId: string;
  consequences: Consequence[];
}

export interface BookSection {
  id: string;
  title: string | null;
  text: string;
  type: SectionType;
  options: BookOption[];
}

export interface UserBookSectionResponse {
  bookId: string;
  health: number;
  consequences: Consequence[];
  section: BookSection;
}

export interface BookHealthResponse {
  health: number;
  maxHealth: number;
}

export interface BookSummary {
  id: string;
  title: string;
  author: string;
  difficulty: Difficulty;
  description?: string;
  chapters: number;
  endings: number;
  tags?: string[];
  sectionType: SectionType; // current section type
  health: number;
}

export interface Book extends BookSummary {
  // Removed redundant fields as they are inherited from BookSummary
  begin: BookSection;
}
