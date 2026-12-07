import { describe, it, expect } from 'vitest';
import { Board } from '../src/objects/MergeLogic';

const row = (b: Board, r: number) => b.cells.slice(r * 5, r * 5 + 5);
const col = (b: Board, c: number) => [0, 1, 2, 3, 4].map(r => b.cells[r * 5 + c]);

describe('Wind gust (World 6)', () => {
  it('slides plants to the edge', () => {
    const b = new Board(5);
    b.cells[0] = 0; b.cells[2] = 1;
    b.blow('r');
    expect(row(b, 0)).toEqual([null, null, null, 0, 1]);
  });

  it('merges equal plants that bump together, once each', () => {
    const b = new Board(5);
    [0, 0, 0, 0].forEach((v, i) => (b.cells[i] = v));
    const { merges } = b.blow('l');
    expect(row(b, 0)).toEqual([1, 1, null, null, null]);
    expect(merges).toEqual([0, 1]);
  });

  it('stops at rocks and frozen plants', () => {
    const b = new Board(5);
    b.blocked.add(3);
    b.cells[0] = 2;
    b.cells[4] = 1;
    b.blow('r');
    expect(row(b, 0)).toEqual([null, null, 2, null, 1]);
    const c = new Board(5);
    c.cells[10] = 0; c.frozen.add(10);   // frozen sprout in row 2
    c.cells[20] = 0;
    c.blow('u');
    expect(col(c, 0)).toEqual([null, null, 0, 0, null]); // the free sprout stops under the ice, no merge with it
    expect(c.frozen.has(10)).toBe(true);
  });

  it('blows up and down along columns', () => {
    const b = new Board(5);
    b.cells[2] = 3; b.cells[12] = 3;
    b.blow('d');
    expect(col(b, 2)).toEqual([null, null, null, null, 4]);
  });

  it('never merges Apple Trees', () => {
    const b = new Board(5);
    b.cells[0] = 5; b.cells[1] = 5;
    expect(b.blow('r').merges).toEqual([]);
    expect(row(b, 0)).toEqual([null, null, null, 5, 5]);
  });
});
