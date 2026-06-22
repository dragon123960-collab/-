import { Trigram, TrigramName } from './types';

// Standard "Early Heaven" or numerical sequence often used in Plum Blossom
// 1: Qian, 2: Dui, 3: Li, 4: Zhen, 5: Xun, 6: Kan, 7: Gen, 8: Kun
export const TRIGRAMS: Record<number, Trigram> = {
  1: { id: 1, name: TrigramName.Qian, chineseName: '乾', nature: '天', lines: [1, 1, 1] },
  2: { id: 2, name: TrigramName.Dui, chineseName: '兑', nature: '泽', lines: [1, 1, 0] },
  3: { id: 3, name: TrigramName.Li, chineseName: '离', nature: '火', lines: [1, 0, 1] },
  4: { id: 4, name: TrigramName.Zhen, chineseName: '震', nature: '雷', lines: [0, 0, 1] },
  5: { id: 5, name: TrigramName.Xun, chineseName: '巽', nature: '风', lines: [0, 1, 1] },
  6: { id: 6, name: TrigramName.Kan, chineseName: '坎', nature: '水', lines: [0, 1, 0] },
  7: { id: 7, name: TrigramName.Gen, chineseName: '艮', nature: '山', lines: [0, 0, 1] }, 
};

export const BAGUA_DATA: Record<number, Trigram> = {
  1: { id: 1, name: TrigramName.Qian, chineseName: '乾', nature: '天', lines: [1, 1, 1] },
  2: { id: 2, name: TrigramName.Dui, chineseName: '兑', nature: '泽', lines: [1, 1, 0] },
  3: { id: 3, name: TrigramName.Li, chineseName: '离', nature: '火', lines: [1, 0, 1] },
  4: { id: 4, name: TrigramName.Zhen, chineseName: '震', nature: '雷', lines: [1, 0, 0] },
  5: { id: 5, name: TrigramName.Xun, chineseName: '巽', nature: '风', lines: [0, 1, 1] },
  6: { id: 6, name: TrigramName.Kan, chineseName: '坎', nature: '水', lines: [0, 1, 0] },
  7: { id: 7, name: TrigramName.Gen, chineseName: '艮', nature: '山', lines: [0, 0, 1] },
  8: { id: 8, name: TrigramName.Kun, chineseName: '坤', nature: '地', lines: [0, 0, 0] },
};

// Map simplified number to 1-8 range for array access
export const normalizeBaguaNumber = (num: number): number => {
    const res = num % 8;
    return res === 0 ? 8 : res;
};

// Map number to 1-6 range for moving line
export const normalizeLineNumber = (num: number): number => {
    const res = num % 6;
    return res === 0 ? 6 : res;
};