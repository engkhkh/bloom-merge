import { describe, it, expect, beforeEach } from 'vitest';

const store: Record<string, string> = {};
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; },
  clear: () => Object.keys(store).forEach(k => delete store[k]), key: () => null, length: 0
} as Storage;

describe('Weekly Garden Show', () => {
  beforeEach(() => localStorage.clear());

  it('names ISO weeks', async () => {
    const { weekKey } = await import('../src/weekly');
    expect(weekKey(new Date(2026, 11, 18))).toBe('2026-W51');
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');   // Friday 1 Jan 2027 is in the last week of 2026
    expect(weekKey(new Date(2027, 0, 4))).toBe('2027-W01');
  });

  it('gives the same puzzle all week and a new twist each week', async () => {
    const { weeklyLevel, weeklyTheme } = await import('../src/weekly');
    expect(weeklyLevel('2027-W05')).toEqual(weeklyLevel('2027-W05'));
    const themes = new Set(['2027-W01', '2027-W02', '2027-W03', '2027-W04', '2027-W05'].map(k => weeklyTheme(k)));
    expect(themes.size).toBe(5);
    expect(weeklyLevel('2027-W02')).toHaveProperty('windEvery');  // week 2 → wind
    expect(weeklyLevel('2027-W03')).toHaveProperty('sun');        // week 3 → sun
    expect(weeklyLevel('2027-W04')).toHaveProperty('dark');       // week 4 → night (from 2027)
    expect(weeklyTheme('2026-W51')).toBe('sun');                  // 2026 weeks keep their twist
  });

  it('gives a ribbon and Magic Water for the first win only', async () => {
    const { recordWeekly, weeklyStatus } = await import('../src/weekly');
    const { load, save } = await import('../src/save');
    save({ unlocked: 1, stars: {}, drops: 2 });
    expect(recordWeekly(false)).toBe(false);
    expect(recordWeekly(true)).toBe(true);
    expect(recordWeekly(true)).toBe(false);
    expect(load().drops).toBe(5);
    expect(weeklyStatus()).toMatchObject({ won: true, ribbons: 1 });
  });
});
