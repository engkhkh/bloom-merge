import { describe, it, expect } from 'vitest';
import { Board, MAX_LEVEL } from '../src/objects/MergeLogic';

describe('Fairy rings (World 9)', () => {
  it('a merge on one ring grows the plant on its twin', () => {
    const b = new Board(5);
    b.setRings([[6, 18]]);
    b.cells[18] = 1;
    expect(b.echo(6)).toBe(18);
    expect(b.cells[18]).toBe(2);
    b.cells[6] = 0;
    expect(b.echo(18)).toBe(6);    // works both ways
    expect(b.cells[6]).toBe(1);
  });

  it('does nothing for plain squares, empty, frozen or full-grown twins', () => {
    const b = new Board(5);
    b.setRings([[0, 24], [4, 20]]);
    expect(b.echo(12)).toBe(-1);
    expect(b.echo(0)).toBe(-1);                       // twin empty
    b.cells[24] = 2; b.frozen.add(24);
    expect(b.echo(0)).toBe(-1);                       // twin frozen
    b.cells[20] = MAX_LEVEL;
    expect(b.echo(4)).toBe(-1);                       // twin is already an Apple Tree
  });
});
