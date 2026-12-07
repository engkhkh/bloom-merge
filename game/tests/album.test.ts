import { describe, it, expect, beforeEach } from 'vitest';

const store: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; }
};
const { VISITORS, checkVisitors } = await import('../src/album');
const { save, load } = await import('../src/save');

describe('Garden Album', () => {
  beforeEach(() => { for (const k of Object.keys(store)) delete store[k]; });

  it('has 18 unique visitors in both languages', () => {
    expect(VISITORS.length).toBe(18);
    expect(new Set(VISITORS.map(v => v.id)).size).toBe(18);
    expect(new Set(VISITORS.map(v => v.emoji)).size).toBe(18);
    for (const v of VISITORS) { expect(v.name.ar).toBeTruthy(); expect(v.hint.ar).toBeTruthy(); }
  });

  it('new visitors arrive from newer features', () => {
    const stars: Record<number, number> = {};
    for (let i = 21; i <= 30; i++) stars[i] = 1;            // Frozen Pond finished
    save({ unlocked: 31, stars, kidMode: false, zenBest: 12000,
      trophies: Array.from({ length: 10 }, (_, i) => 't' + i),
      trophyStats: { trapped: 5, shared: 1 } });
    const got = checkVisitors().map(v => v.id).sort();
    expect(got).toEqual(['hamster', 'hen', 'koala', 'panda', 'penguin']);
    expect(load().visitors).toContain('penguin');
    expect(checkVisitors()).toEqual([]);                     // only once
  });
});
