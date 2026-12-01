import { describe, it, expect } from 'vitest';

const store: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; }
};
const { exportCode, readCode, importCode } = await import('../src/transfer');
const { load } = await import('../src/save');

describe('Progress transfer codes', () => {
  const data = { unlocked: 17, stars: { 1: 3, 2: 2 }, kidMode: false, lang: 'ar' as const, zenBest: 5120,
    garden: [{ l: 4, x: 100, y: 300 }], visitors: ['bee', 'frog'], drops: 6 };

  it('round-trips all progress, including Arabic settings', () => {
    const code = exportCode(data);
    expect(code.startsWith('BLOOM1.')).toBe(true);
    expect(readCode(code)).toEqual(data);
  });

  it('accepts codes with spaces or line breaks from messaging apps', () => {
    const code = exportCode(data);
    const messy = code.slice(0, 20) + '\n ' + code.slice(20);
    expect(readCode(messy)).toEqual(data);
  });

  it('rejects cut-off, changed or random codes', () => {
    const code = exportCode(data);
    expect(readCode(code.slice(0, -5))).toBeNull();
    expect(readCode(code.replace('BLOOM1.e', 'BLOOM1.f'))).toBeNull();
    expect(readCode('hello')).toBeNull();
    expect(readCode('BLOOM1.abc.def')).toBeNull();
  });

  it("loading a code replaces this device's progress", () => {
    expect(importCode(exportCode(data))).toBe(true);
    expect(load().unlocked).toBe(17);
    expect(importCode('nope')).toBe(false);
    expect(load().unlocked).toBe(17);
  });
});
