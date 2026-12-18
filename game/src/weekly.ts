// Weekly Garden Show: one special puzzle each week, the same for everyone.
// Each week borrows the twist of a different world (rocks and ice, weeds, wind, sunshine),
// so players keep meeting the later worlds' ideas. Winning it the first time each week
// gives a ribbon 🎀 and 3 Magic Water.
import { Level } from './levels';
import { load, save } from './save';
import { seededRandom, dailySeed } from './daily';

// 'night' joins from 2027, so the weeks of 2026 keep the puzzles players already saw
export const WEEKLY_THEMES = ['rocks', 'weeds', 'wind', 'sun', 'night'] as const;
export type WeeklyTheme = typeof WEEKLY_THEMES[number];
export const WEEKLY_DROPS = 3;

/** ISO week, e.g. "2026-W51" (weeks start on Monday) */
export function weekKey(d = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);           // the Thursday of this week decides the year
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

export function weeklySeed(key = weekKey()): number { return dailySeed(`show-${key}`); }

export function weeklyTheme(key = weekKey()): WeeklyTheme {
  const themes = Number(key.slice(0, 4)) >= 2027 ? WEEKLY_THEMES.length : 4;
  return WEEKLY_THEMES[Number(key.slice(-2)) % themes];
}

/** Which world's music fits this week's twist */
export function weeklyMusicLevel(key = weekKey()): number {
  return { rocks: 15, weeds: 35, wind: 55, sun: 65, night: 75 }[weeklyTheme(key)];
}

/** This week's puzzle, built from the week */
export function weeklyLevel(key = weekKey()): Level {
  const r = seededRandom(weeklySeed(key));
  const theme = weeklyTheme(key);
  // pick distinct cells away from the very centre
  const pool = [...Array(25).keys()].filter(i => i !== 12);
  const pick = (n: number) => Array.from({ length: n }, () => pool.splice(Math.floor(r() * pool.length), 1)[0]);
  const big = r() < 0.5;
  const level: Level = {
    id: -4,
    goalLevel: big ? 5 : 4,
    goalCount: big ? 1 : 2,
    moves: big ? 40 : 34,
    startSeeds: 10
  };
  if (theme === 'rocks') { level.rocks = pick(2); level.ice = pick(2).map(i => [i, 2] as [number, number]); level.moves += 6; }
  if (theme === 'weeds') { level.weeds = pick(2); level.weedEvery = 5; level.moves += 8; }
  if (theme === 'wind') { level.windEvery = 4; level.windDirs = ['rdlu', 'rl', 'ud'][Math.floor(r() * 3)]; level.moves += 6; }
  // sunny weeks always aim for an Apple Tree, so the sun can never overgrow the goal
  if (theme === 'night') { level.dark = pick(7); level.moves += 12; }
  if (theme === 'sun') { level.sun = pick(2); level.sunEvery = 4; level.goalLevel = 5; level.goalCount = 1; level.moves = 44; }
  return level;
}

export interface WeeklyStatus { won: boolean; ribbons: number; theme: WeeklyTheme; key: string; }

export function weeklyStatus(): WeeklyStatus {
  const d = load();
  const key = weekKey();
  return { won: d.weeklyKey === key && !!d.weeklyWon, ribbons: d.ribbons ?? 0, theme: weeklyTheme(key), key };
}

/** Save a result. Returns true when this is the first win this week (ribbon and Magic Water given). */
export function recordWeekly(won: boolean): boolean {
  const d = load();
  const key = weekKey();
  if (d.weeklyKey !== key) { d.weeklyKey = key; d.weeklyWon = false; }
  if (!won || d.weeklyWon) { save(d); return false; }
  d.weeklyWon = true;
  d.ribbons = (d.ribbons ?? 0) + 1;
  d.drops = (d.drops ?? 0) + WEEKLY_DROPS;
  save(d);
  return true;
}
