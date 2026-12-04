// Custom puzzles from the Level Editor, shared as a short code like BM-3-2-40-10-4821.
// The last number is the board seed, so a friend who enters the code gets the exact same board.
import { Level } from './levels';

/** Obstacle map, 25 characters row by row: '.' empty, 'R' rock, 'W' weed, 'I' frozen sprout */
export type Tiles = string;
export const EMPTY_TILES: Tiles = '.'.repeat(25);

export interface Custom { goalLevel: number; goalCount: number; moves: number; startSeeds: number; seed: number; tiles?: Tiles; }

export const LIMITS = {
  goalLevel: [2, 5], goalCount: [1, 5], moves: [10, 200], startSeeds: [4, 16]
} as const;

const clamp = (v: number, [a, b]: readonly [number, number]) => Math.min(b, Math.max(a, v));

export function newSeed() { return Math.floor(Math.random() * 9000) + 1000; }

export function toCode(c: Custom): string {
  const base = `BM-${c.goalLevel}-${c.goalCount}-${c.moves}-${c.startSeeds}-${c.seed}`;
  // Obstacles are added only when there are some, so simple puzzles keep short codes
  return c.tiles && /[RWI]/.test(c.tiles) ? `${base}-${c.tiles}` : base;
}

/** Read a code; returns null when it isn't a valid Bloom Merge puzzle code. */
export function fromCode(code: string): Custom | null {
  const m = code.trim().toUpperCase().match(/^BM-(\d)-(\d)-(\d{1,3})-(\d{1,2})-(\d{1,6})(?:-([.RWI]{25}))?$/);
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
    ...(tiles && /[RWI]/.test(tiles) ? { tiles } : {})
  };
}

export function toLevel(c: Custom): Level {
  const t = c.tiles ?? EMPTY_TILES;
  const cells = (ch: string) => [...t].flatMap((x, i) => (x === ch ? [i] : []));
  const level: Level = { id: -2, goalLevel: c.goalLevel, goalCount: c.goalCount, moves: c.moves, startSeeds: c.startSeeds };
  if (cells('R').length) level.rocks = cells('R');
  if (cells('W').length) { level.weeds = cells('W'); level.weedEvery = 4; }
  if (cells('I').length) level.ice = cells('I').map(i => [i, 1] as [number, number]);
  return level;
}

/** Rough difficulty: seeds needed vs. moves allowed */
export function difficulty(c: Custom): 0 | 1 | 2 | 3 {
  const merges = c.goalCount * (2 ** c.goalLevel - 1);
  const obstacles = [...(c.tiles ?? '')].filter(x => x !== '.').length;
  const ratio = merges / c.moves + obstacles * 0.03;
  return ratio < 0.4 ? 0 : ratio < 0.65 ? 1 : ratio < 0.9 ? 2 : 3;
}

/** Tap a cell in the editor: empty → rock → weed → ice → empty */
export function cycleTile(tiles: Tiles, i: number): Tiles {
  const next: Record<string, string> = { '.': 'R', R: 'W', W: 'I', I: '.' };
  return tiles.slice(0, i) + next[tiles[i]] + tiles.slice(i + 1);
}
