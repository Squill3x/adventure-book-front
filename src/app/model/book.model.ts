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
  text: string;
  type: SectionType;
  /** Absent on END sections. */
  options?: BookOption[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  difficulty: Difficulty;
  sections: BookSection[];
  /** Not in the JSON files: optional, used by the home page when present. */
  description?: string;
  tags?: string[];
}
