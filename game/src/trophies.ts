// Trophies: long-term goals across every mode. Each one gives +1 💧 the first time.
import { load, save, SaveData } from './save';
import { stats } from './album';
import { VISITORS } from './album';
import { LEVELS } from './levels';

export interface Trophy {
  id: string;
  icon: string;
  en: string; ar: string;
  progress: (d: SaveData) => [number, number]; // [current, target]
}

const worldWins = (d: SaveData, from: number, to: number) =>
  LEVELS.filter(l => l.id >= from && l.id <= to && (d.stars[l.id] ?? 0) > 0).length;
const threeStars = (d: SaveData) => Object.values(d.stars).filter(s => s >= 3).length;
const ts = (d: SaveData) => d.trophyStats ?? {};

export const TROPHIES: Trophy[] = [
  { id: 'merge100', icon: '🌱', en: 'Merge 100 times', ar: 'ادمج 100 مرة', progress: d => [stats(d).merges, 100] },
  { id: 'merge1000', icon: '🌿', en: 'Merge 1,000 times', ar: 'ادمج 1000 مرة', progress: d => [stats(d).merges, 1000] },
  { id: 'apple1', icon: '🍎', en: 'Grow your first Apple Tree', ar: 'ازرع أول شجرة تفاح', progress: d => [stats(d).grown[5], 1] },
  { id: 'apple10', icon: '🧺', en: 'Grow 10 Apple Trees', ar: 'ازرع 10 أشجار تفاح', progress: d => [stats(d).grown[5], 10] },
  { id: 'world1', icon: '☀️', en: 'Finish Sunny Meadow', ar: 'أنهِ المرج المشمس', progress: d => [worldWins(d, 1, 10), 10] },
  { id: 'world2', icon: '🪨', en: 'Finish Rocky Garden', ar: 'أنهِ الحديقة الصخرية', progress: d => [worldWins(d, 11, 20), 10] },
  { id: 'world3', icon: '❄️', en: 'Finish Frozen Pond', ar: 'أنهِ البركة المتجمدة', progress: d => [worldWins(d, 21, 30), 10] },
  { id: 'world4', icon: '🌿', en: 'Finish Weedy Orchard', ar: 'أنهِ البستان العشبي', progress: d => [worldWins(d, 31, 40), 10] },
  { id: 'world5', icon: '🐹', en: 'Finish Busy Burrow', ar: 'أنهِ الجحر المزدحم', progress: d => [worldWins(d, 41, 50), 10] },
  { id: 'world6', icon: '🌬️', en: 'Finish Windy Hills', ar: 'أنهِ التلال العاصفة', progress: d => [worldWins(d, 51, 60), 10] },
  { id: 'world7', icon: '☀️', en: 'Finish Golden Terrace', ar: 'أنهِ المدرّجات الذهبية', progress: d => [worldWins(d, 61, 70), 10] },
  { id: 'ribbons3', icon: '🎀', en: 'Win 3 Weekly Garden Shows', ar: 'اربح 3 معارض حديقة أسبوعية', progress: d => [d.ribbons ?? 0, 3] },
  { id: 'world8', icon: '🌙', en: 'Finish Moonlit Garden', ar: 'أنهِ حديقة القمر', progress: d => [worldWins(d, 71, 80), 10] },
  { id: 'world9', icon: '🍄', en: 'Finish Mushroom Woods', ar: 'أنهِ غابة الفطر', progress: d => [worldWins(d, 81, 90), 10] },
  { id: 'world10', icon: '🌊', en: 'Finish River Valley', ar: 'أنهِ وادي النهر', progress: d => [worldWins(d, 91, 100), 10] },
  { id: 'trap10', icon: '🌱', en: 'Box in 10 hamsters', ar: 'حاصر 10 هامسترات', progress: d => [ts(d).trapped ?? 0, 10] },
  { id: 'stars10', icon: '⭐', en: '3 stars on 10 levels', ar: '3 نجوم في 10 مراحل', progress: d => [threeStars(d), 10] },
  { id: 'starsAll', icon: '🌟', en: '3 stars on every level', ar: '3 نجوم في كل المراحل', progress: d => [threeStars(d), LEVELS.length] },
  { id: 'zen5k', icon: '🧘', en: 'Score 5,000 in Zen Garden', ar: '5000 نقطة في الحديقة الهادئة', progress: d => [d.zenBest ?? 0, 5000] },
  { id: 'zen20k', icon: '🏯', en: 'Score 20,000 in Zen Garden', ar: '20000 نقطة في الحديقة الهادئة', progress: d => [d.zenBest ?? 0, 20000] },
  { id: 'harvest', icon: '🍏', en: 'Harvest Apple Trees in Zen', ar: 'احصد أشجار التفاح في الوضع الهادئ', progress: d => [ts(d).harvests ?? 0, 1] },
  { id: 'combo10', icon: '🔥', en: '10 merges in a row', ar: '10 دمجات متتالية', progress: d => [ts(d).bestCombo ?? 0, 10] },
  { id: 'streak7', icon: '📅', en: '7-day Daily Challenge streak', ar: '7 أيام متتالية في تحدي اليوم', progress: d => [stats(d).bestStreak, 7] },
  { id: 'quests10', icon: '📜', en: 'Finish 10 Daily Quests', ar: 'أنجز 10 مهام يومية', progress: d => [ts(d).quests ?? 0, 10] },
  { id: 'garden25', icon: '🏡', en: 'Plant 25 things in My Garden', ar: 'ازرع 25 نبتة في حديقتي', progress: d => [(d.garden ?? []).length, 25] },
  { id: 'album', icon: '📖', en: 'Find all the animal visitors', ar: 'اعثر على كل الحيوانات الزائرة', progress: d => [(d.visitors ?? []).length, VISITORS.length] }
];

export const isEarned = (id: string, d: SaveData = load()) => (d.trophies ?? []).includes(id);

/** Check every trophy; newly earned ones are saved, give +1 💧 each, and are returned for a celebration */
export function checkTrophies(): Trophy[] {
  const d = load();
  const have = new Set(d.trophies ?? []);
  const fresh = TROPHIES.filter(t => !have.has(t.id) && (() => { const [c, n] = t.progress(d); return c >= n; })());
  if (!fresh.length) return [];
  d.trophies = [...have, ...fresh.map(t => t.id)];
  d.drops = (d.drops ?? 2) + fresh.length;
  save(d);
  return fresh;
}

/** Update the extra counters trophies need */
export function bumpTrophyStat(key: 'harvests' | 'quests' | 'trapped' | 'shared', n = 1) {
  const d = load();
  d.trophyStats = { ...(d.trophyStats ?? {}), [key]: ((d.trophyStats ?? {})[key] ?? 0) + n };
  save(d);
}
export function recordCombo(len: number) {
  const d = load();
  if (len <= (d.trophyStats?.bestCombo ?? 0)) return;
  d.trophyStats = { ...(d.trophyStats ?? {}), bestCombo: len };
  save(d);
}
