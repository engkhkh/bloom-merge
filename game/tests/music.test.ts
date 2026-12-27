import { describe, it, expect } from 'vitest';
import { THEMES, themeFor } from '../src/music';

describe('Music themes', () => {
  it('each world has its own tune', () => {
    expect(themeFor({ levelId: 1 })).toBe('meadow');
    expect(themeFor({ levelId: 15 })).toBe('rocky');
    expect(themeFor({ levelId: 30 })).toBe('frozen');
    expect(themeFor({ levelId: 31 })).toBe('orchard');
    expect(themeFor({ levelId: 50 })).toBe('burrow');
    expect(themeFor({ levelId: 55 })).toBe('windy');
    expect(themeFor({ levelId: 65 })).toBe('golden');
    expect(themeFor({ levelId: 75 })).toBe('moonlit');
    expect(themeFor({ levelId: 85 })).toBe('woods');
    expect(themeFor({ levelId: 95 })).toBe('river');
    expect(new Set(['meadow', 'rocky', 'frozen', 'orchard', 'burrow'].map(id => JSON.stringify(THEMES[id as keyof typeof THEMES].melody))).size).toBe(5);
  });
  it('menu, Zen, and Ramadan/Eid override', () => {
    expect(themeFor({})).toBe('menu');
    expect(themeFor({ zen: true })).toBe('zen');
    expect(themeFor({ levelId: 12, season: 'ramadan' })).toBe('hijaz');
    expect(themeFor({ season: 'eid' })).toBe('hijaz');
  });
  it('all notes are pleasant audible frequencies', () => {
    for (const t of Object.values(THEMES)) {
      for (const f of [...t.melody, ...t.bass]) { expect(f).toBeGreaterThan(60); expect(f).toBeLessThan(1400); }
      expect(t.stepMs).toBeGreaterThan(250);
    }
  });
});
