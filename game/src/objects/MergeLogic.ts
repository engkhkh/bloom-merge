// Pure game rules: no drawing here, so they are easy to test.

export const ITEMS = ['🌰', '🌱', '🌷', '🌻', '🌳', '🍎'];
export const MAX_LEVEL = ITEMS.length - 1;

export type Cell = number | null;
export type Wind = 'r' | 'l' | 'u' | 'd'; // item level 0..MAX_LEVEL, or empty

export class Board {
  cells: Cell[];
  /** Cells covered by rocks: nothing can be placed or moved there */
  blocked = new Set<number>();
  /** Cells whose plant is frozen in ice: can't be moved or merged until thawed */
  frozen = new Set<number>();
  /** Cells overgrown with weeds: blocked until a merge next to them pulls the weed out; weeds spread */
  weeds = new Set<number>();
  /** Cells with a wandering hamster: blocked; hamsters step to a free neighbour after every move */
  critters = new Set<number>();
  /** Sunny patches (World 7): when the sun shines, the plant standing on each one grows a stage */
  sunny = new Set<number>();
  /** Dark squares (World 8): the plant on one is hidden until a merge next to it lights the square */
  dark = new Set<number>();
  /** Fairy rings (World 9): linked pairs of squares; a merge on one makes the plant on its twin grow a stage */
  rings = new Map<number, number>();
  /** The river (World 10): squares in flow order, upstream first */
  river: number[] = [];
  /** Zen Garden: two Apple Trees can be harvested (both removed) to make room */
  harvest = false;
  constructor(public size: number, private rng: () => number = Math.random) {
    this.cells = new Array(size * size).fill(null);
  }

  index(col: number, row: number) { return row * this.size + col; }

  emptyCells(): number[] {
    return this.cells.flatMap((c, i) => (c === null && !this.blocked.has(i) && !this.weeds.has(i) && !this.critters.has(i) ? [i] : []));
  }

  /** Put a seed in a random empty cell. Returns the cell index, or -1 if full. */
  spawn(level = 0): number {
    const empty = this.emptyCells();
    if (empty.length === 0) return -1;
    const i = empty[Math.floor(this.rng() * empty.length)];
    this.cells[i] = level;
    return i;
  }

  /**
   * Try to move item from -> to.
   * Same item  => merge into the next level.
   * Empty cell => simple move.
   */
  move(from: number, to: number): 'merge' | 'move' | 'harvest' | 'invalid' {
    if (from === to || this.blocked.has(to) || this.blocked.has(from) || this.frozen.has(from) || this.frozen.has(to) || this.weeds.has(to) || this.critters.has(to)) return 'invalid';
    const a = this.cells[from];
    const b = this.cells[to];
    if (a === null) return 'invalid';
    if (b === null) {
      this.cells[to] = a;
      this.cells[from] = null;
      return 'move';
    }
    if (a === b && a === MAX_LEVEL && this.harvest) {
      this.cells[to] = null;
      this.cells[from] = null;
      return 'harvest';
    }
    if (a === b && a < MAX_LEVEL) {
      this.cells[to] = a + 1;
      this.cells[from] = null;
      return 'merge';
    }
    return 'invalid';
  }

  /** Magic Water: grow one plant by a level in place (not frozen, not already the biggest) */
  grow(i: number): boolean {
    const c = this.cells[i];
    if (c === null || c >= MAX_LEVEL || this.frozen.has(i) || this.blocked.has(i)) return false;
    this.cells[i] = c + 1;
    return true;
  }

  count(level: number) { return this.cells.filter(c => c === level).length; }

  /** Two cells holding the same item that can still grow, or null */
  findPair(): [number, number] | null {
    const seen = new Map<number, number>();
    for (let i = 0; i < this.cells.length; i++) {
      const c = this.cells[i];
      if (c === null || (c === MAX_LEVEL && !this.harvest) || this.frozen.has(i)) continue;
      if (seen.has(c)) return [seen.get(c)!, i];
      seen.set(c, i);
    }
    return null;
  }

  /** True when no merge is possible and the board is full. */
  isStuck(): boolean {
    if (this.emptyCells().length > 0) return false;
    return this.findPair() === null;
  }

  /** Orthogonal neighbours of a cell */
  neighbours(i: number): number[] {
    const c = i % this.size, r = Math.floor(i / this.size);
    const out: number[] = [];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr;
      if (nc >= 0 && nr >= 0 && nc < this.size && nr < this.size) out.push(this.index(nc, nr));
    }
    return out;
  }

  /** Pull out weeds next to a merge. Returns the cleared cells. */
  pullWeedsAround(i: number): number[] {
    return this.neighbours(i).filter(n => this.weeds.delete(n));
  }

  /** Each weed spreads into one random empty neighbouring cell. Returns the new weed cells. */
  spreadWeeds(): number[] {
    const grown: number[] = [];
    for (const w of [...this.weeds]) {
      const opts = this.neighbours(w).filter(n => this.cells[n] === null && !this.blocked.has(n) && !this.weeds.has(n));
      if (!opts.length) continue;
      const n = opts[Math.floor(this.rng() * opts.length)];
      this.weeds.add(n);
      grown.push(n);
    }
    return grown;
  }

  /**
   * Every hamster steps to a random free neighbour. A hamster with nowhere to go is trapped:
   * it curls up and leaves a sprout behind. Returns the steps and the trapped cells.
   */
  moveCritters(): { steps: [number, number][]; trapped: number[] } {
    const steps: [number, number][] = [];
    const trapped: number[] = [];
    for (const h of [...this.critters]) {
      const free = this.neighbours(h).filter(n =>
        this.cells[n] === null && !this.blocked.has(n) && !this.weeds.has(n) && !this.critters.has(n));
      this.critters.delete(h);
      if (free.length) {
        const n = free[Math.floor(this.rng() * free.length)];
        this.critters.add(n);
        steps.push([h, n]);
      } else {
        this.cells[h] = 1; // a sprout gift
        trapped.push(h);
      }
    }
    return { steps, trapped };
  }

  /**
   * A gust of wind (World 6): every plant slides as far as it can in one direction, like 2048.
   * Two equal plants that bump together merge (each plant merges at most once per gust).
   * Rocks, weeds, hamsters and frozen plants stay put and stop the slide.
   * Returns each slide [from, to] and the cells where a merge happened.
   */
  blow(dir: Wind): { slides: [number, number][]; merges: number[] } {
    const n = this.size;
    const slides: [number, number][] = [];
    const merges: number[] = [];
    const fixed = (i: number) => this.blocked.has(i) || this.frozen.has(i) || this.weeds.has(i) || this.critters.has(i);
    for (let a = 0; a < n; a++) {
      // the line, starting at the edge the wind blows towards
      const line: number[] = [];
      for (let b = 0; b < n; b++) {
        const k = dir === 'r' || dir === 'd' ? n - 1 - b : b;
        line.push(dir === 'r' || dir === 'l' ? this.index(k, a) : this.index(a, k));
      }
      let slot = 0;                 // next free place in the line
      let last: number | null = null; // place of the last plant that can still merge
      for (let k = 0; k < n; k++) {
        const i = line[k];
        if (fixed(i)) { slot = k + 1; last = null; continue; }
        const v = this.cells[i];
        if (v === null) continue;
        if (last !== null && this.cells[line[last]] === v && v < MAX_LEVEL) {
          this.cells[line[last]] = v + 1;
          this.cells[i] = null;
          slides.push([i, line[last]]);
          merges.push(line[last]);
          last = null;
          continue;
        }
        const to = line[slot];
        if (to !== i) { this.cells[to] = v; this.cells[i] = null; slides.push([i, to]); }
        last = slot;
        slot++;
      }
    }
    return { slides, merges };
  }

  /**
   * The sun shines (World 7): every plant on a sunny patch grows one stage, up to the Apple Tree.
   * Frozen plants stay frozen. Returns the cells that grew.
   */
  shine(): number[] {
    const grew: number[] = [];
    this.sunny.forEach(i => {
      const v = this.cells[i];
      if (v === null || this.frozen.has(i) || v >= MAX_LEVEL) return;
      this.cells[i] = v + 1;
      grew.push(i);
    });
    return grew.sort((a, b) => a - b);
  }

  /**
   * The river flows (World 10): every plant in the river moves one square downstream if it can.
   * A plant that bumps into an equal one merges with it (once per flow); at the river's end plants stay.
   * Frozen plants, rocks, weeds and hamsters block the flow. Returns the slides and merge squares.
   */
  flow(): { slides: [number, number][]; merges: number[] } {
    const slides: [number, number][] = [];
    const merges: number[] = [];
    const merged = new Set<number>();
    const fixed = (i: number) => this.blocked.has(i) || this.frozen.has(i) || this.weeds.has(i) || this.critters.has(i);
    for (let k = this.river.length - 2; k >= 0; k--) {
      const i = this.river[k], next = this.river[k + 1];
      const v = this.cells[i];
      if (v === null || fixed(i) || fixed(next)) continue;
      const w = this.cells[next];
      if (w === null) { this.cells[next] = v; this.cells[i] = null; slides.push([i, next]); continue; }
      if (w === v && v < MAX_LEVEL && !merged.has(next)) {
        this.cells[next] = v + 1; this.cells[i] = null; slides.push([i, next]); merges.push(next); merged.add(next);
      }
    }
    return { slides, merges };
  }

  /** Set the fairy-ring pairs (both directions) */
  setRings(pairs: [number, number][]) {
    this.rings = new Map();
    for (const [a, b] of pairs) { this.rings.set(a, b); this.rings.set(b, a); }
  }

  /** A merge landed on square i: if it is a fairy ring, the plant on its twin grows a stage. Returns the twin that grew, or -1. */
  echo(i: number): number {
    const twin = this.rings.get(i);
    if (twin === undefined) return -1;
    const v = this.cells[twin];
    if (v === null || this.frozen.has(twin) || v >= MAX_LEVEL) return -1;
    this.cells[twin] = v + 1;
    return twin;
  }

  /** Fireflies (World 8): light the merge square and the squares next to it, for good. Returns the lit squares. */
  lightAround(i: number): number[] {
    const out: number[] = [];
    for (const n of [i, ...this.neighbours(i)]) if (this.dark.delete(n)) out.push(n);
    return out.sort((a, b) => a - b);
  }

  /** Thaw frozen plants next to (up/down/left/right of) a cell. Returns the thawed cells. */
  thawAround(i: number): number[] {
    const c = i % this.size, r = Math.floor(i / this.size);
    const out: number[] = [];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= this.size || nr >= this.size) continue;
      const n = this.index(nc, nr);
      if (this.frozen.delete(n)) out.push(n);
    }
    return out;
  }

}
