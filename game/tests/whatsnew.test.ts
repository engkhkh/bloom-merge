import { describe, it, expect, beforeEach } from 'vitest';

const store: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; }
};
const { NEWS, CURRENT, pendingNews, markNewsSeen } = await import('../src/whatsnew');
const { save } = await import('../src/save');
const pkg = JSON.parse((await import('node:fs')).readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

describe("What's new", () => {
  beforeEach(() => { for (const k of Object.keys(store)) delete store[k]; });

  it('matches the app version (major.minor) and has both languages', () => {
    // Bug-fix versions (x.y.Z) reuse the x.y.0 card so players aren't shown news for small fixes
    expect(CURRENT.split('.').slice(0, 2)).toEqual(pkg.version.split('.').slice(0, 2));
    expect(NEWS[0].ar.length).toBe(NEWS[0].en.length);
  });
  it('new players skip it', () => {
    expect(pendingNews()).toBeNull();
  });
  it('returning players see it once', () => {
    save({ unlocked: 7, stars: { 1: 3 }, kidMode: false });
    expect(pendingNews()?.version).toBe(CURRENT);
    markNewsSeen();
    expect(pendingNews()).toBeNull();
  });
});
