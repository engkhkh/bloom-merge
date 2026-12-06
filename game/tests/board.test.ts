import { describe, it, expect } from 'vitest';
import { Board, MAX_LEVEL } from '../src/objects/MergeLogic';

const board = (cells: (number | null)[]) => { const b = new Board(5, () => 0); b.cells = [...cells, ...Array(25 - cells.length).fill(null)]; return b; };

describe('Board', () => {
  it('merges two equal plants into the next level', () => {
    const b = board([0, 0]);
    expect(b.move(0, 1)).toBe('merge');
    expect(b.cells[1]).toBe(1);
    expect(b.cells[0]).toBeNull();
  });

  it('moves into an empty cell and rejects different plants', () => {
    const b = board([0, null, 1]);
    expect(b.move(0, 1)).toBe('move');
    expect(b.move(1, 2)).toBe('invalid');
  });

  it('never merges past the last plant', () => {
    const b = board([MAX_LEVEL, MAX_LEVEL]);
    expect(b.move(0, 1)).toBe('invalid');
  });

  it('treats rocks as blocked cells', () => {
    const b = board([0]);
    b.blocked = new Set([1]);
    expect(b.move(0, 1)).toBe('invalid');
    expect(b.emptyCells()).not.toContain(1);
  });

  it('keeps frozen plants still until a merge next to them thaws them', () => {
    const b = board([1, null, 0, 0]);
    b.frozen = new Set([0]);
    expect(b.move(0, 1)).toBe('invalid');      // can't move ice
    expect(b.findPair()).toEqual([2, 3]);      // frozen plant is not a hint
    expect(b.move(2, 1)).toBe('move');
    expect(b.move(3, 1)).toBe('merge');        // merge at cell 1, next to cell 0
    expect(b.thawAround(1)).toEqual([0]);
    expect(b.frozen.size).toBe(0);
    expect(b.move(1, 0)).toBe('merge');        // thawed sprout now merges
  });

  it('is stuck only when full and nothing can merge', () => {
    const full = board(Array.from({ length: 25 }, (_, i) => i % 5)); // 0..4 repeated: pairs exist
    expect(full.isStuck()).toBe(false);
    const stuck = board(Array.from({ length: 25 }, (_, i) => (i === 0 ? 0 : MAX_LEVEL)));
    expect(stuck.isStuck()).toBe(true);
  });

  it('weeds block cells, spread into empty neighbours, and get pulled by a merge next to them', () => {
    const b = board([0, 0]);
    b.weeds = new Set([12]);
    expect(b.emptyCells()).not.toContain(12);
    expect(b.move(0, 12)).toBe('invalid');
    const grown = b.spreadWeeds();
    expect(grown.length).toBe(1);
    expect(b.neighbours(12)).toContain(grown[0]);
    expect(b.pullWeedsAround(7)).toEqual([12]);   // 7 is above 12
    expect(b.weeds.has(12)).toBe(false);
  });
});

describe('Zen Garden harvest', () => {
  it('only harvests two Apple Trees when harvesting is on', () => {
    const off = new Board(5, () => 0);
    off.cells[0] = MAX_LEVEL; off.cells[1] = MAX_LEVEL;
    expect(off.move(0, 1)).toBe('invalid');
    expect(off.findPair()).toBeNull();
    const on = new Board(5, () => 0);
    on.harvest = true;
    on.cells[0] = MAX_LEVEL; on.cells[1] = MAX_LEVEL;
    expect(on.findPair()).toEqual([0, 1]);
    expect(on.move(0, 1)).toBe('harvest');
    expect(on.cells[0]).toBeNull();
    expect(on.cells[1]).toBeNull();
  });
});

describe('Hamsters', () => {
  it('hop to a free neighbour, and a boxed-in hamster leaves a sprout', () => {
    const b = new Board(5, () => 0);
    b.critters = new Set([0]);
    let r = b.moveCritters();
    expect(r.steps).toEqual([[0, 1]]);          // first free neighbour
    expect(b.emptyCells()).not.toContain(1);    // hamster cell is blocked
    // box the hamster in at cell 1 (neighbours 0, 2, 6)
    b.cells[0] = 0; b.cells[2] = 0; b.cells[6] = 0;
    r = b.moveCritters();
    expect(r.trapped).toEqual([1]);
    expect(b.cells[1]).toBe(1);                 // a sprout gift
    expect(b.critters.size).toBe(0);
  });
});
