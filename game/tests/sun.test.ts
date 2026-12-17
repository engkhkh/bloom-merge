import { describe, it, expect } from 'vitest';
import { Board, MAX_LEVEL } from '../src/objects/MergeLogic';

describe('Sunshine (World 7)', () => {
  it('grows the plants on sunny patches by one stage', () => {
    const b = new Board(5);
    b.sunny = new Set([0, 6, 12]);
    b.cells[0] = 0; b.cells[6] = 3; b.cells[1] = 0;
    expect(b.shine()).toEqual([0, 6]);
    expect([b.cells[0], b.cells[6], b.cells[1], b.cells[12]]).toEqual([1, 4, 0, null]);
  });

  it('leaves frozen plants and Apple Trees alone', () => {
    const b = new Board(5);
    b.sunny = new Set([3, 4]);
    b.cells[3] = 1; b.frozen.add(3);
    b.cells[4] = MAX_LEVEL;
    expect(b.shine()).toEqual([]);
    expect([b.cells[3], b.cells[4]]).toEqual([1, MAX_LEVEL]);
  });
});
