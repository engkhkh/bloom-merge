import { describe, it, expect, beforeEach } from 'vitest';

const store: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; }
};
const { TROPHIES, checkTrophies, recordCombo, bumpTrophyStat } = await import('../src/trophies');
const { save, load } = await import('../src/save');

describe('Trophies', () => {
  beforeEach(() => { for (const k of Object.keys(store)) delete store[k]; });

  it('have unique ids and both languages', () => {
    expect(new Set(TROPHIES.map(t => t.id)).size).toBe(TROPHIES.length);
    for (const t of TROPHIES) { expect(t.en.length).toBeGreaterThan(3); expect(t.ar.length).toBeGreaterThan(3); }
  });

  it('a new player has none', () => {
    expect(checkTrophies()).toEqual([]);
  });

  it('awards finished goals once, with +1 💧 each', () => {
    const stars: Record<number, number> = {};
    for (let i = 1; i <= 10; i++) stars[i] = 3;
    save({ unlocked: 11, stars, kidMode: false, drops: 2, zenBest: 6000 });
    recordCombo(12);
    bumpTrophyStat('harvests');
    const got = checkTrophies().map(t => t.id).sort();
    expect(got).toEqual(['combo10', 'harvest', 'stars10', 'world1', 'zen5k'].sort());
    expect(load().drops).toBe(2 + got.length);
    expect(checkTrophies()).toEqual([]);           // not twice
  });

  it('recordCombo only keeps the best', () => {
    recordCombo(5); recordCombo(3);
    expect(load().trophyStats?.bestCombo).toBe(5);
  });
});
