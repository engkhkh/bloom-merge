import { describe, it, expect } from 'vitest';
import { Board, MAX_LEVEL } from '../src/objects/MergeLogic';

describe('River (World 10)', () => {
  it('moves plants one square downstream, together', () => {
    const b = new Board(5);
    b.river = [10, 11, 12, 13, 14];
    b.cells[10] = 0; b.cells[11] = 1;
    const { slides } = b.flow();
    expect(slides).toEqual([[11, 12], [10, 11]]);
    expect([b.cells[10], b.cells[11], b.cells[12]]).toEqual([null, 0, 1]);
  });

  it('merges twins that bump together, once per flow, and stops at the end', () => {
    const b = new Board(5);
    b.river = [0, 1, 2];
    b.cells[0] = 2; b.cells[1] = 2; b.cells[2] = 3;
    const { merges } = b.flow();
    // 1 → 2? no: 2 holds a 3; 0 → 1 merges the two 2s into a 3 at square 1
    expect(merges).toEqual([1]);
    expect([b.cells[0], b.cells[1], b.cells[2]]).toEqual([null, 3, 3]);
    b.flow();   // the new 3 bumps into the 3 at the end: merge to 4
    expect([b.cells[1], b.cells[2]]).toEqual([null, 4]);
    b.cells[2] = MAX_LEVEL; b.cells[1] = MAX_LEVEL;
    expect(b.flow().merges).toEqual([]);  // Apple Trees never merge
  });

  it('is blocked by rocks and frozen plants', () => {
    const b = new Board(5);
    b.river = [0, 1, 2];
    b.cells[0] = 0; b.blocked.add(1);
    expect(b.flow().slides).toEqual([]);
    const c = new Board(5);
    c.river = [0, 1];
    c.cells[0] = 1; c.frozen.add(0);
    expect(c.flow().slides).toEqual([]);
  });
});
