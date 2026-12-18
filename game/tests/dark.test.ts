import { describe, it, expect } from 'vitest';
import { Board } from '../src/objects/MergeLogic';

describe('Moonlit squares (World 8)', () => {
  it('lights the merge square and its neighbours, once', () => {
    const b = new Board(5);
    b.dark = new Set([0, 6, 7, 8, 12, 24]);
    expect(b.lightAround(7)).toEqual([6, 7, 8, 12]);
    expect([...b.dark].sort((x, y) => x - y)).toEqual([0, 24]);
    expect(b.lightAround(7)).toEqual([]);
  });

  it('does not change how plants move or merge', () => {
    const b = new Board(5);
    b.dark = new Set([1]);
    b.cells[0] = 2; b.cells[1] = 2;
    expect(b.move(0, 1)).toBe('merge');
    expect(b.cells[1]).toBe(3);
  });
});
