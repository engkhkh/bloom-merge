// Custom puzzles from the Level Editor, shared as a short code like BM-3-2-40-10-4821.
// The last number is the board seed, so a friend who enters the code gets the exact same board.
import { Level } from './levels';

/** Obstacle map, 25 characters row by row: '.' empty, 'R' rock, 'W' weed, 'I' frozen sprout, 'S' sunny patch, 'D' dark square, 'F' fairy ring */
export type Tiles = string;
export const EMPTY_TILES: Tiles = '.'.repeat(25);

export interface Custom {
  goalLevel: number; goalCount: number; moves: number; startSeeds: number; seed: number; tiles?: Tiles;
  windEvery?: number;   // 0 or missing: no wind; 2–6: a gust after that many moves
  windDirs?: string;    // one of WIND_PATTERNS
}

/** Wind patterns the editor offers, in the order a tap cycles them */
export const WIND_PATTERNS = ['rdlu', 'rl', 'ud', 'r', 'd'] as const;
export const WIND_EVERY = [2, 6] as const;

export const LIMITS = {
  goalLevel: [2, 5], goalCount: [1, 5], moves: [10, 200], startSeeds: [4, 16]
} as const;

const clamp = (v: number, [a, b]: readonly [number, number]) => Math.min(b, Math.max(a, v));

export function newSeed() { return Math.floor(Math.random() * 9000) + 1000; }

export function toCode(c: Custom): string {
  const base = `BM-${c.goalLevel}-${c.goalCount}-${c.moves}-${c.startSeeds}-${c.seed}`;
  // Obstacles are added only when there are some, so simple puzzles keep short codes
  const withTiles = c.tiles && /[RWISDF]/.test(c.tiles) ? `${base}-${c.tiles}` : base;
  // Wind goes last, e.g. -W3RDLU, so codes from older versions still read the same
  return c.windEvery ? `${withTiles}-W${c.windEvery}${(c.windDirs || 'rdlu').toUpperCase()}` : withTiles;
}

/** Read a code; returns null when it isn't a valid Bloom Merge puzzle code. */
export function fromCode(code: string): Custom | null {
  const m = code.trim().toUpperCase().match(/^BM-(\d)-(\d)-(\d{1,3})-(\d{1,2})-(\d{1,6})(?:-([.RWISDF]{25}))?(?:-W(\d)([RLUD]{1,4}))?$/);
  if (!m) return null;
  const [g, n, mv, s, seed] = m.slice(1, 6).map(Number);
  const tiles = m[6];
  if (g < LIMITS.goalLevel[0] || g > LIMITS.goalLevel[1]) return null;
  return {
    goalLevel: g,
    goalCount: clamp(n, LIMITS.goalCount),
    moves: clamp(mv, LIMITS.moves),
    startSeeds: clamp(s, LIMITS.startSeeds),
    seed,
    ...(tiles && /[RWISDF]/.test(tiles) ? { tiles } : {}),
    ...(m[7] ? { windEvery: clamp(Number(m[7]), WIND_EVERY), windDirs: m[8].toLowerCase() } : {})
  };
}

export function toLevel(c: Custom): Level {
  const t = c.tiles ?? EMPTY_TILES;
  const cells = (ch: string) => [...t].flatMap((x, i) => (x === ch ? [i] : []));
  const level: Level = { id: -2, goalLevel: c.goalLevel, goalCount: c.goalCount, moves: c.moves, startSeeds: c.startSeeds };
  if (cells('R').length) level.rocks = cells('R');
  if (cells('W').length) { level.weeds = cells('W'); level.weedEvery = 4; }
  if (cells('I').length) level.ice = cells('I').map(i => [i, 1] as [number, number]);
  // sunny patches (like World 7): the sun shines every 3 moves
  if (cells('S').length) { level.sun = cells('S'); level.sunEvery = 3; }
  // dark squares (like World 8): plants on them stay hidden until a merge next to them
  if (cells('D').length) level.dark = cells('D');
  // fairy rings (like World 9): paired in reading order, 1st with 2nd, 3rd with 4th...; a ring left over has no twin
  const rings = ringPairs(c.tiles);
  if (rings.length) level.rings = rings;
  if (c.windEvery) { level.windEvery = c.windEvery; level.windDirs = c.windDirs || 'rdlu'; }
  return level;
}

/** Rough difficulty: seeds needed vs. moves allowed */
export function difficulty(c: Custom): 0 | 1 | 2 | 3 {
  const merges = c.goalCount * (2 ** c.goalLevel - 1);
  const obstacles = [...(c.tiles ?? '')].filter(x => x !== '.' && x !== 'S' && x !== 'D' && x !== 'F').length;  // sunny patches and fairy rings help
  const dark = [...(c.tiles ?? '')].filter(x => x === 'D').length;   // hidden plants make it a little harder
  const ratio = merges / c.moves + obstacles * 0.03 + (c.windEvery ? 0.1 : 0) + dark * 0.015;
  return ratio < 0.4 ? 0 : ratio < 0.65 ? 1 : ratio < 0.9 ? 2 : 3;
}

/** Tap a cell in the editor: empty → rock → weed → ice → sunny patch → dark square → fairy ring → empty */
export function cycleTile(tiles: Tiles, i: number): Tiles {
  const next: Record<string, string> = { '.': 'R', R: 'W', W: 'I', I: 'S', S: 'D', D: 'F', F: '.' };
  return tiles.slice(0, i) + next[tiles[i]] + tiles.slice(i + 1);
}

/** Most fairy rings a custom puzzle can have (3 pairs) */
export const MAX_RINGS = 6;

/** Fairy-ring pairs from a tile map: rings in reading order, paired two by two */
export function ringPairs(tiles?: Tiles): [number, number][] {
  const at = [...(tiles ?? '')].flatMap((x, i) => (x === 'F' ? [i] : []));
  const pairs: [number, number][] = [];
  for (let k = 0; k + 1 < at.length; k += 2) pairs.push([at[k], at[k + 1]]);
  return pairs;
}
