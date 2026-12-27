import type { Wind } from './objects/MergeLogic';

export interface Level {
  id: number;
  goalLevel: number;   // which item to grow (index in ITEMS)
  goalCount: number;   // how many of it
  moves: number;       // move limit (ignored in Kid Mode)
  startSeeds: number;
  rocks?: number[];    // blocked cells (0–24, row by row)
  ice?: [number, number][]; // frozen plants: [cell, plant level]
  weeds?: number[];     // cells starting with weeds
  weedEvery?: number;   // weeds spread after this many moves (default 4)
  critters?: number[];  // cells starting with a wandering hamster
  windEvery?: number;   // a gust of wind blows after this many moves (World 6)
  windDirs?: string;    // gust directions in turn: r, l, u, d (default 'rdlu')
  sun?: number[];       // sunny patches (World 7)
  sunEvery?: number;    // the sun shines after this many moves
  dark?: number[];      // dark squares (World 8): plants on them are hidden until lit
  rings?: [number, number][];  // fairy-ring pairs (World 9): a merge on one grows the plant on the other
  river?: number[];     // the river (World 10): squares in flow order; plants drift one square downstream after every move
}

export const LEVELS: Level[] = [
  { id: 1,  goalLevel: 2, goalCount: 2, moves: 20, startSeeds: 6 },
  { id: 2,  goalLevel: 3, goalCount: 1, moves: 25, startSeeds: 8 },
  { id: 3,  goalLevel: 3, goalCount: 2, moves: 35, startSeeds: 8 },
  { id: 4,  goalLevel: 4, goalCount: 1, moves: 45, startSeeds: 10 },
  { id: 5,  goalLevel: 3, goalCount: 4, moves: 50, startSeeds: 10 },
  { id: 6,  goalLevel: 4, goalCount: 2, moves: 65, startSeeds: 10 },
  { id: 7,  goalLevel: 5, goalCount: 1, moves: 80, startSeeds: 10 },
  { id: 8,  goalLevel: 4, goalCount: 3, moves: 85, startSeeds: 12 },
  { id: 9,  goalLevel: 5, goalCount: 2, moves: 140, startSeeds: 12 },
  { id: 10, goalLevel: 5, goalCount: 3, moves: 200, startSeeds: 12 },
  // World 2: Rocky Garden – rocks block some cells
  { id: 11, goalLevel: 2, goalCount: 3, moves: 18, startSeeds: 8, rocks: [12] },
  { id: 12, goalLevel: 3, goalCount: 2, moves: 26, startSeeds: 8, rocks: [6, 8, 16, 18] },
  { id: 13, goalLevel: 4, goalCount: 1, moves: 28, startSeeds: 10, rocks: [0, 4, 20, 24] },
  { id: 14, goalLevel: 3, goalCount: 3, moves: 38, startSeeds: 8, rocks: [10, 11, 13, 14] },
  { id: 15, goalLevel: 4, goalCount: 2, moves: 55, startSeeds: 10, rocks: [2, 10, 14, 22] },
  { id: 16, goalLevel: 3, goalCount: 3, moves: 38, startSeeds: 6, rocks: [6, 7, 8, 16, 17, 18] },
  { id: 17, goalLevel: 4, goalCount: 1, moves: 28, startSeeds: 8, rocks: [0, 1, 3, 4, 20, 21, 23, 24] },
  { id: 18, goalLevel: 5, goalCount: 1, moves: 56, startSeeds: 10, rocks: [7, 11, 12, 13, 17] },
  { id: 19, goalLevel: 4, goalCount: 3, moves: 80, startSeeds: 10, rocks: [5, 9, 12, 15, 19] },
  { id: 20, goalLevel: 5, goalCount: 2, moves: 110, startSeeds: 10, rocks: [0, 4, 6, 8, 16, 18, 20, 24] },
  // World 3: Frozen Pond – frozen plants thaw when you merge right next to them
  { id: 21, goalLevel: 2, goalCount: 2, moves: 14, startSeeds: 6, ice: [[12, 1]] },
  { id: 22, goalLevel: 3, goalCount: 1, moves: 10, startSeeds: 6, ice: [[6, 2], [18, 2]] },
  { id: 23, goalLevel: 3, goalCount: 2, moves: 24, startSeeds: 8, ice: [[0, 1], [4, 1], [20, 1], [24, 1]] },
  { id: 24, goalLevel: 4, goalCount: 1, moves: 14, startSeeds: 8, ice: [[11, 3], [13, 2]] },
  { id: 25, goalLevel: 3, goalCount: 3, moves: 22, startSeeds: 8, rocks: [12], ice: [[7, 2], [11, 2], [13, 2], [17, 2]] },
  { id: 26, goalLevel: 4, goalCount: 1, moves: 18, startSeeds: 8, ice: [[2, 2], [10, 2], [14, 2], [22, 2]] },
  { id: 27, goalLevel: 4, goalCount: 2, moves: 55, startSeeds: 8, rocks: [6, 8, 16, 18], ice: [[12, 3]] },
  { id: 28, goalLevel: 5, goalCount: 1, moves: 28, startSeeds: 10, ice: [[0, 3], [4, 3], [20, 2], [24, 2]] },
  { id: 29, goalLevel: 4, goalCount: 3, moves: 70, startSeeds: 10, rocks: [12], ice: [[7, 3], [11, 3], [13, 1], [17, 1]] },
  { id: 30, goalLevel: 5, goalCount: 2, moves: 100, startSeeds: 10, rocks: [0, 4, 20, 24], ice: [[6, 3], [8, 3], [16, 2], [18, 2]] },
  // World 4: Weedy Orchard – weeds spread every few moves; merge next to a weed to pull it out
  { id: 31, goalLevel: 2, goalCount: 2, moves: 12, startSeeds: 8, weeds: [12], weedEvery: 5 },
  { id: 32, goalLevel: 3, goalCount: 1, moves: 14, startSeeds: 8, weeds: [0, 24], weedEvery: 5 },
  { id: 33, goalLevel: 3, goalCount: 2, moves: 21, startSeeds: 8, weeds: [6, 18], weedEvery: 4 },
  { id: 34, goalLevel: 4, goalCount: 1, moves: 22, startSeeds: 10, weeds: [2, 22], weedEvery: 4 },
  { id: 35, goalLevel: 3, goalCount: 3, moves: 31, startSeeds: 8, rocks: [12], weeds: [0, 4, 20, 24], weedEvery: 5 },
  { id: 36, goalLevel: 4, goalCount: 1, moves: 22, startSeeds: 10, weeds: [7, 17], weedEvery: 3 },
  { id: 37, goalLevel: 4, goalCount: 2, moves: 45, startSeeds: 10, rocks: [6, 8], weeds: [16, 18, 12], weedEvery: 4 },
  { id: 38, goalLevel: 5, goalCount: 1, moves: 46, startSeeds: 10, weeds: [0, 4, 20, 24], weedEvery: 4 },
  { id: 39, goalLevel: 4, goalCount: 3, moves: 67, startSeeds: 10, rocks: [12], weeds: [2, 10, 14, 22], weedEvery: 4 },
  { id: 40, goalLevel: 5, goalCount: 2, moves: 93, startSeeds: 10, rocks: [0, 4], weeds: [20, 24, 12], weedEvery: 3 },
  // World 5: Busy Burrow – hamsters wander one step after every move; box one in to get a sprout
  { id: 41, goalLevel: 2, goalCount: 2, moves: 12, startSeeds: 8, critters: [12] },
  { id: 42, goalLevel: 3, goalCount: 1, moves: 14, startSeeds: 8, critters: [6, 18] },
  { id: 43, goalLevel: 3, goalCount: 2, moves: 21, startSeeds: 8, critters: [0, 24, 12] },
  { id: 44, goalLevel: 4, goalCount: 1, moves: 22, startSeeds: 10, critters: [7, 17] },
  { id: 45, goalLevel: 3, goalCount: 3, moves: 28, startSeeds: 8, rocks: [12], critters: [0, 4, 20, 24] },
  { id: 46, goalLevel: 4, goalCount: 1, moves: 21, startSeeds: 10, critters: [6, 8, 16, 18] },
  { id: 47, goalLevel: 4, goalCount: 2, moves: 42, startSeeds: 10, rocks: [6, 8], critters: [12, 22] },
  { id: 48, goalLevel: 5, goalCount: 1, moves: 42, startSeeds: 10, critters: [2, 10, 14, 22] },
  { id: 49, goalLevel: 4, goalCount: 3, moves: 60, startSeeds: 10, rocks: [12], critters: [0, 4, 20, 24, 7] },
  { id: 50, goalLevel: 5, goalCount: 2, moves: 87, startSeeds: 10, rocks: [0, 4], critters: [12, 20, 24, 17] },
  // World 6: Windy Hills – every few moves a gust slides all plants one way; matching plants that bump together merge
  { id: 51, goalLevel: 2, goalCount: 2, moves: 10, startSeeds: 8, windEvery: 4, windDirs: 'r' },
  { id: 52, goalLevel: 3, goalCount: 1, moves: 12, startSeeds: 8, windEvery: 4, windDirs: 'rl' },
  { id: 53, goalLevel: 3, goalCount: 2, moves: 28, startSeeds: 8, windEvery: 3, windDirs: 'rdlu' },
  { id: 54, goalLevel: 4, goalCount: 1, moves: 16, startSeeds: 10, rocks: [12], windEvery: 3, windDirs: 'ud' },
  { id: 55, goalLevel: 3, goalCount: 3, moves: 38, startSeeds: 8, rocks: [6, 8, 16, 18], windEvery: 4, windDirs: 'rdlu' },
  { id: 56, goalLevel: 4, goalCount: 1, moves: 15, startSeeds: 10, windEvery: 2, windDirs: 'lr' },
  { id: 57, goalLevel: 4, goalCount: 2, moves: 24, startSeeds: 10, rocks: [12], ice: [[0, 2], [24, 2]], windEvery: 3, windDirs: 'drul' },
  { id: 58, goalLevel: 5, goalCount: 1, moves: 32, startSeeds: 10, windEvery: 3, windDirs: 'rdlu' },
  { id: 59, goalLevel: 4, goalCount: 3, moves: 90, startSeeds: 10, rocks: [7, 17], windEvery: 4, windDirs: 'ud' },
  { id: 60, goalLevel: 5, goalCount: 2, moves: 62, startSeeds: 10, rocks: [0, 4, 20, 24], windEvery: 2, windDirs: 'rdlu' },
  // World 7: Golden Terrace – every few moves the sun shines and plants on sunny patches grow a stage
  { id: 61, goalLevel: 3, goalCount: 1, moves: 14, startSeeds: 8, sun: [12], sunEvery: 3 },
  { id: 62, goalLevel: 3, goalCount: 2, moves: 20, startSeeds: 8, sun: [6, 8], sunEvery: 4 },
  { id: 63, goalLevel: 4, goalCount: 1, moves: 15, startSeeds: 10, sun: [0, 4, 20, 24], sunEvery: 4 },
  { id: 64, goalLevel: 3, goalCount: 3, moves: 34, startSeeds: 8, rocks: [7, 17], sun: [11, 13], sunEvery: 3 },
  { id: 65, goalLevel: 4, goalCount: 2, moves: 42, startSeeds: 10, sun: [12], sunEvery: 2 },
  { id: 66, goalLevel: 4, goalCount: 2, moves: 28, startSeeds: 10, ice: [[0, 2], [24, 2]], sun: [6, 18], sunEvery: 4 },
  { id: 67, goalLevel: 5, goalCount: 1, moves: 25, startSeeds: 10, sun: [2, 22], sunEvery: 3 },
  { id: 68, goalLevel: 4, goalCount: 3, moves: 90, startSeeds: 10, sun: [7, 17], sunEvery: 3, windEvery: 4, windDirs: 'lr' },
  { id: 69, goalLevel: 5, goalCount: 1, moves: 25, startSeeds: 10, rocks: [0, 4, 20, 24], sun: [12], sunEvery: 3 },
  { id: 70, goalLevel: 5, goalCount: 2, moves: 30, startSeeds: 10, rocks: [12], sun: [6, 8, 16, 18], sunEvery: 4 },
  // World 8: Moonlit Garden – plants on dark squares are hidden until a merge next to them lets the fireflies light the square
  { id: 71, goalLevel: 3, goalCount: 1, moves: 11, startSeeds: 8, dark: [6, 7, 8, 11, 13, 16, 17, 18] },
  { id: 72, goalLevel: 3, goalCount: 2, moves: 20, startSeeds: 8, dark: [0, 1, 2, 3, 4, 20, 21, 22, 23, 24] },
  { id: 73, goalLevel: 4, goalCount: 1, moves: 21, startSeeds: 10, dark: [0, 1, 5, 3, 4, 9, 15, 20, 21, 19, 23, 24] },
  { id: 74, goalLevel: 3, goalCount: 3, moves: 30, startSeeds: 8, rocks: [12], dark: [6, 7, 8, 11, 13, 16, 17, 18] },
  { id: 75, goalLevel: 4, goalCount: 1, moves: 18, startSeeds: 10, ice: [[0, 2], [4, 2]], dark: [1, 2, 3, 5, 9, 6, 8] },
  { id: 76, goalLevel: 4, goalCount: 2, moves: 54, startSeeds: 10, sun: [12], sunEvery: 4, dark: [6, 8, 16, 18, 2, 10, 14, 22] },
  { id: 77, goalLevel: 4, goalCount: 2, moves: 42, startSeeds: 10, rocks: [6, 18], dark: [7, 11, 12, 13, 17, 0, 24] },
  { id: 78, goalLevel: 5, goalCount: 1, moves: 32, startSeeds: 10, windEvery: 4, windDirs: 'ud', dark: [10, 11, 12, 13, 14] },
  { id: 79, goalLevel: 4, goalCount: 3, moves: 63, startSeeds: 10, weeds: [0, 24], weedEvery: 5, dark: [2, 10, 14, 22, 6, 18] },
  { id: 80, goalLevel: 5, goalCount: 2, moves: 86, startSeeds: 10, rocks: [12], dark: [0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24] },
  // World 9: Mushroom Woods – fairy rings come in pairs; a merge on one ring makes the plant on its twin grow a stage
  { id: 81, goalLevel: 3, goalCount: 1, moves: 8, startSeeds: 8, rings: [[6, 18]] },
  { id: 82, goalLevel: 3, goalCount: 2, moves: 16, startSeeds: 8, rings: [[0, 24], [4, 20]] },
  { id: 83, goalLevel: 4, goalCount: 1, moves: 17, startSeeds: 10, rings: [[7, 17], [11, 13]] },
  { id: 84, goalLevel: 3, goalCount: 3, moves: 31, startSeeds: 8, rocks: [12], rings: [[6, 8], [16, 18]] },
  { id: 85, goalLevel: 4, goalCount: 2, moves: 28, startSeeds: 10, ice: [[0, 2], [24, 2]], rings: [[2, 22]] },
  { id: 86, goalLevel: 4, goalCount: 2, moves: 61, startSeeds: 10, sun: [12], sunEvery: 4, rings: [[6, 18], [8, 16]] },
  { id: 87, goalLevel: 5, goalCount: 1, moves: 35, startSeeds: 10, rings: [[1, 23], [5, 19], [3, 21]] },
  { id: 88, goalLevel: 4, goalCount: 3, moves: 88, startSeeds: 10, windEvery: 4, windDirs: 'lr', rings: [[2, 22], [10, 14]] },
  { id: 89, goalLevel: 5, goalCount: 1, moves: 36, startSeeds: 10, weeds: [0, 24], weedEvery: 5, rings: [[6, 18], [8, 16]] },
  { id: 90, goalLevel: 5, goalCount: 2, moves: 64, startSeeds: 10, rocks: [12], rings: [[6, 18], [8, 16], [2, 22]] },
  // World 10: River Valley – after every move, plants in the river drift one square downstream; twins that bump together merge
  { id: 91, goalLevel: 3, goalCount: 1, moves: 8, startSeeds: 8, river: [10, 11, 12, 13, 14] },
  { id: 92, goalLevel: 4, goalCount: 1, moves: 17, startSeeds: 8, river: [2, 7, 12, 17, 22] },
  { id: 93, goalLevel: 4, goalCount: 1, moves: 17, startSeeds: 10, river: [0, 1, 2, 3, 4, 9, 14] },
  { id: 94, goalLevel: 4, goalCount: 1, moves: 16, startSeeds: 10, rocks: [6, 8], river: [10, 11, 12, 13, 14] },
  { id: 95, goalLevel: 5, goalCount: 1, moves: 30, startSeeds: 10, river: [0, 1, 2, 7, 12, 13, 14, 19, 24] },
  { id: 96, goalLevel: 5, goalCount: 1, moves: 25, startSeeds: 10, ice: [[0, 2], [4, 2]], river: [20, 21, 22, 23, 24] },
  { id: 97, goalLevel: 5, goalCount: 1, moves: 30, startSeeds: 10, sun: [12], sunEvery: 4, river: [2, 7, 17, 22] },
  { id: 98, goalLevel: 5, goalCount: 1, moves: 31, startSeeds: 10, rings: [[6, 18]], river: [10, 11, 12, 13, 14] },
  { id: 99, goalLevel: 5, goalCount: 1, moves: 29, startSeeds: 10, dark: [0, 4, 20, 24], river: [0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20] },
  { id: 100, goalLevel: 5, goalCount: 2, moves: 54, startSeeds: 10, rocks: [12], river: [0, 1, 2, 7, 6, 5, 10, 15, 16, 17, 22, 23, 24] }
];

export const LEVELS_PER_WORLD = 10;

/** Direction of the n-th gust (0-based) in a windy level */
export function windDir(l: Level, n: number): Wind {
  const dirs = (l.windDirs || 'rdlu') as string;
  return dirs[n % dirs.length] as Wind;
}
