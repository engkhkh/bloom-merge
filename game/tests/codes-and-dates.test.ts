import { describe, it, expect } from 'vitest';
import { toCode, fromCode } from '../src/custom';
import { dailySeed, seededRandom, todayKey } from '../src/daily';
import { seasonFor } from '../src/season';

describe('Level Editor codes', () => {
  it('round-trips a puzzle', () => {
    const c = { goalLevel: 3, goalCount: 2, moves: 40, startSeeds: 8, seed: 1036 };
    expect(toCode(c)).toBe('BM-3-2-40-8-1036');
    expect(fromCode('bm-3-2-40-8-1036')).toEqual(c);
  });
  it('rejects bad codes and clamps values', () => {
    expect(fromCode('hello')).toBeNull();
    expect(fromCode('BM-9-1-10-4-1')).toBeNull();
    expect(fromCode('BM-2-9-999-99-5')).toEqual({ goalLevel: 2, goalCount: 5, moves: 200, startSeeds: 16, seed: 5 });
  });
});

describe('Daily Challenge', () => {
  it('gives everyone the same random sequence on the same day', () => {
    const a = seededRandom(dailySeed('2026-11-24')), b = seededRandom(dailySeed('2026-11-24'));
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(dailySeed('2026-11-24')).not.toBe(dailySeed('2026-11-25'));
  });
  it('formats dates as YYYY-MM-DD', () => {
    expect(todayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('Seasons', () => {
  const at = (d: string) => seasonFor(new Date(d + 'T12:00:00Z'));
  it('picks seasons by month', () => {
    expect(at('2026-04-10')).toBe('spring');
    expect(at('2026-07-10')).toBe('summer');
    expect(at('2026-11-24')).toBe('autumn');
    expect(at('2026-12-20')).toBe('winter');
  });
  it('knows Ramadan and Eid', () => {
    expect(at('2027-02-20')).toBe('ramadan');
    expect(at('2027-03-10')).toBe('eid');
  });
});

describe('Level Editor obstacles', () => {
  const tiles = '....R' + '..W..' + '..I..' + '.....' + 'R....';
  it('round-trips obstacles in the share code', async () => {
    const { toCode, fromCode, toLevel } = await import('../src/custom');
    const c = { goalLevel: 4, goalCount: 1, moves: 60, startSeeds: 8, seed: 77, tiles };
    const code = toCode(c);
    expect(code).toBe(`BM-4-1-60-8-77-${tiles}`);
    expect(fromCode(code.toLowerCase())).toEqual(c);
    const l = toLevel(c);
    expect(l.rocks).toEqual([4, 20]);
    expect(l.weeds).toEqual([7]);
    expect(l.ice).toEqual([[12, 1]]);
  });
  it('old codes without obstacles still work and stay short', async () => {
    const { toCode, fromCode } = await import('../src/custom');
    expect(fromCode('BM-3-2-40-8-1036')).toEqual({ goalLevel: 3, goalCount: 2, moves: 40, startSeeds: 8, seed: 1036 });
    expect(toCode({ goalLevel: 3, goalCount: 2, moves: 40, startSeeds: 8, seed: 1036, tiles: '.'.repeat(25) })).toBe('BM-3-2-40-8-1036');
  });
  it('cycles a tile: empty → rock → weed → ice → sun → dark → ring → empty', async () => {
    const { cycleTile } = await import('../src/custom');
    let t = '.'.repeat(25);
    const seen: string[] = [];
    for (let i = 0; i < 7; i++) { t = cycleTile(t, 3); seen.push(t[3]); }
    expect(seen).toEqual(['R', 'W', 'I', 'S', 'D', 'F', '.']);
  });
});

describe('Puzzle codes with wind', () => {
  it('round-trips wind and keeps old codes working', async () => {
    const { toCode, fromCode, toLevel } = await import('../src/custom');
    const c = { goalLevel: 3, goalCount: 2, moves: 40, startSeeds: 8, seed: 4821, windEvery: 3, windDirs: 'rl' };
    expect(toCode(c)).toBe('BM-3-2-40-8-4821-WRL'.replace('-W', '-W3'));
    expect(fromCode(toCode(c))).toEqual(c);
    expect(fromCode('BM-3-2-40-8-4821')).toEqual({ goalLevel: 3, goalCount: 2, moves: 40, startSeeds: 8, seed: 4821 });
    const tiles = 'R'.padEnd(25, '.');
    const both = fromCode(`BM-4-1-30-10-77-${tiles}-W2RDLU`)!;
    expect(both.tiles).toBe(tiles);
    expect(toLevel(both)).toMatchObject({ rocks: [0], windEvery: 2, windDirs: 'rdlu' });
    expect(toLevel(fromCode('BM-3-2-40-8-4821')!).windEvery).toBeUndefined();
    expect(fromCode('BM-3-2-40-8-4821-W9RL')!.windEvery).toBe(6);  // clamped
    expect(fromCode('BM-3-2-40-8-4821-W3XY')).toBeNull();
  });
});

describe('Puzzle codes with sunny patches', () => {
  it('round-trips sun tiles and turns them into a sunny level', async () => {
    const { toCode, fromCode, toLevel, cycleTile, difficulty } = await import('../src/custom');
    const tiles = 'S...R'.padEnd(25, '.');
    const c = { goalLevel: 4, goalCount: 1, moves: 20, startSeeds: 10, seed: 99, tiles };
    expect(toCode(c)).toBe(`BM-4-1-20-10-99-${tiles}`);
    expect(fromCode(toCode(c))).toEqual(c);
    expect(toLevel(c)).toMatchObject({ rocks: [4], sun: [0], sunEvery: 3 });
    expect(cycleTile('I'.padEnd(25, '.'), 0)[0]).toBe('S');
    expect(cycleTile(tiles, 0)[0]).toBe('D');
    // a sunny patch does not count as an obstacle for difficulty
    expect(difficulty({ ...c, tiles: 'S'.padEnd(25, '.') })).toBe(difficulty({ ...c, tiles: undefined }));
  });
});

describe('Puzzle codes with dark squares', () => {
  it('round-trips dark tiles into a moonlit level', async () => {
    const { toCode, fromCode, toLevel } = await import('../src/custom');
    const tiles = 'D.D..'.padEnd(25, '.');
    const c = { goalLevel: 3, goalCount: 1, moves: 25, startSeeds: 8, seed: 7, tiles };
    expect(fromCode(toCode(c))).toEqual(c);
    expect(toLevel(c)).toMatchObject({ dark: [0, 2] });
  });
});

describe('Puzzle codes with fairy rings', () => {
  it('pairs rings in reading order and round-trips them', async () => {
    const { toCode, fromCode, toLevel, ringPairs } = await import('../src/custom');
    const tiles = 'F...F'.padEnd(20, '.') + 'F...F';
    const c = { goalLevel: 4, goalCount: 1, moves: 30, startSeeds: 10, seed: 5, tiles };
    expect(fromCode(toCode(c))).toEqual(c);
    expect(toLevel(c).rings).toEqual([[0, 4], [20, 24]]);
    expect(ringPairs('F'.padEnd(25, '.'))).toEqual([]);          // a lone ring has no twin
    expect(toLevel({ ...c, tiles: 'F'.padEnd(25, '.') }).rings).toBeUndefined();
  });
});
