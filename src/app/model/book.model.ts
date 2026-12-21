export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type SectionType = 'BEGIN' | 'NODE' | 'END';
export type ConsequenceType = 'LOSE_HEALTH' | 'GAIN_HEALTH';

export interface Consequence {
  type: ConsequenceType;
  value: string;
  text: string;
}

export interface BookOption {
  description: string;
  gotoId: number;
  consequence?: Consequence;
}

export interface BookSection {
  id: number;
  title?: string;
  text: string;
  type: SectionType;
  options?: BookOption[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  difficulty: Difficulty;
  begin: BookSection;
  chapters: number;
  endings: number;

  description?: string; // Not in file
  tags?: string[]; // Not in file
}
