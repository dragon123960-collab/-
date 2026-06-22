export enum TrigramName {
  Qian = 'Qian',
  Dui = 'Dui',
  Li = 'Li',
  Zhen = 'Zhen',
  Xun = 'Xun',
  Kan = 'Kan',
  Gen = 'Gen',
  Kun = 'Kun'
}

export interface Trigram {
  id: number; // 0-7 (internally), usually mapped from 1-8 input
  name: TrigramName;
  chineseName: string;
  nature: string;
  lines: [number, number, number]; // 0 for Yin (broken), 1 for Yang (solid). Bottom to Top.
}

export interface HexagramData {
  upper: Trigram;
  lower: Trigram;
  lines: number[]; // Array of 6 numbers (0 or 1). Index 0 is bottom.
  name?: string;
  chineseName?: string;
  fullName?: string;
  guaCi?: string;
  description?: string;
}

export enum GameStage {
  Intro = 'INTRO',
  SelectUpper = 'SELECT_UPPER',
  SelectLower = 'SELECT_LOWER',
  SelectLine = 'SELECT_LINE',
  Calculating = 'CALCULATING',
  Result = 'RESULT'
}

export interface DivinationResult {
  benGua: HexagramData; // Original
  huGua: HexagramData;  // Mutual
  bianGua: HexagramData; // Changed
  movingLineIndex: number; // 1-6 (1 is bottom)
}

export interface AIInterpretation {
  summary: string;
  poem: string;
  guaCi: string; // The original Zhouyi text
  interpretation: string;
  advice: string;
}