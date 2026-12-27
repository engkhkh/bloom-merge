// Garden Album: animals that visit your garden as you play.
import { load, save, SaveData } from './save';
import { LEVELS } from './levels';

/** Every level from..to has been won */
const worldDone = (d: SaveData, from: number, to: number) =>
  LEVELS.filter(l => l.id >= from && l.id <= to).every(l => (d.stars?.[l.id] ?? 0) > 0);

export interface Stats {
  merges: number;
  grown: number[];      // how many of each plant level you have grown, ever
  dailyWins: number;
  bestStreak: number;
  familyGames: number;
}

export interface Visitor {
  id: string;
  emoji: string;
  name: { en: string; ar: string };
  hint: { en: string; ar: string };
  check: (s: Stats, d: SaveData) => boolean;
}

export const VISITORS: Visitor[] = [
  { id: 'ladybug', emoji: '🐞', name: { en: 'Ladybug', ar: 'دعسوقة' }, hint: { en: 'Grow a Tulip', ar: 'ازرع توليب' }, check: s => s.grown[2] >= 1 },
  { id: 'bee', emoji: '🐝', name: { en: 'Bee', ar: 'نحلة' }, hint: { en: 'Grow a Sunflower', ar: 'ازرع عباد الشمس' }, check: s => s.grown[3] >= 1 },
  { id: 'bird', emoji: '🐦', name: { en: 'Bird', ar: 'عصفور' }, hint: { en: 'Grow a Tree', ar: 'ازرع شجرة' }, check: s => s.grown[4] >= 1 },
  { id: 'rabbit', emoji: '🐰', name: { en: 'Rabbit', ar: 'أرنب' }, hint: { en: 'Grow an Apple Tree', ar: 'ازرع شجرة تفاح' }, check: s => s.grown[5] >= 1 },
  { id: 'caterpillar', emoji: '🐛', name: { en: 'Caterpillar', ar: 'يرقة' }, hint: { en: 'Merge 25 times', ar: 'ادمج 25 مرة' }, check: s => s.merges >= 25 },
  { id: 'snail', emoji: '🐌', name: { en: 'Snail', ar: 'حلزون' }, hint: { en: 'Merge 100 times', ar: 'ادمج 100 مرة' }, check: s => s.merges >= 100 },
  { id: 'ant', emoji: '🐜', name: { en: 'Ant', ar: 'نملة' }, hint: { en: 'Merge 300 times', ar: 'ادمج 300 مرة' }, check: s => s.merges >= 300 },
  { id: 'frog', emoji: '🐸', name: { en: 'Frog', ar: 'ضفدع' }, hint: { en: 'Grow 10 Sunflowers', ar: 'ازرع 10 عباد شمس' }, check: s => s.grown[3] >= 10 },
  { id: 'turtle', emoji: '🐢', name: { en: 'Turtle', ar: 'سلحفاة' }, hint: { en: 'Grow 5 Trees', ar: 'ازرع 5 أشجار' }, check: s => s.grown[4] >= 5 },
  { id: 'chick', emoji: '🐤', name: { en: 'Chick', ar: 'كتكوت' }, hint: { en: 'Win a Daily Challenge', ar: 'افز بتحدي اليوم' }, check: s => s.dailyWins >= 1 },
  { id: 'cat', emoji: '🐱', name: { en: 'Cat', ar: 'قطة' }, hint: { en: '3-day Daily streak', ar: '3 أيام متتالية' }, check: s => s.bestStreak >= 3 },
  { id: 'dog', emoji: '🐶', name: { en: 'Dog', ar: 'كلب' }, hint: { en: 'Play Family Garden', ar: 'العب حديقة العائلة' }, check: s => s.familyGames >= 1 },
  // Added in 1.10 for the newer worlds and features
  { id: 'penguin', emoji: '🐧', name: { en: 'Penguin', ar: 'بطريق' }, hint: { en: 'Finish Frozen Pond', ar: 'أنهِ البركة المتجمدة' }, check: (_s, d) => worldDone(d, 21, 30) },
  { id: 'sheep', emoji: '🐑', name: { en: 'Sheep', ar: 'خروف' }, hint: { en: 'Finish Weedy Orchard', ar: 'أنهِ البستان العشبي' }, check: (_s, d) => worldDone(d, 31, 40) },
  { id: 'hamster', emoji: '🐹', name: { en: 'Hamster', ar: 'هامستر' }, hint: { en: 'Box in 5 hamsters', ar: 'حاصر 5 هامسترات' }, check: (_s, d) => (d.trophyStats?.trapped ?? 0) >= 5 },
  { id: 'panda', emoji: '🐼', name: { en: 'Panda', ar: 'باندا' }, hint: { en: 'Score 10,000 in Zen', ar: '10000 نقطة في الهادئ' }, check: (_s, d) => (d.zenBest ?? 0) >= 10000 },
  { id: 'hen', emoji: '🐔', name: { en: 'Hen', ar: 'دجاجة' }, hint: { en: 'Earn 10 trophies', ar: 'اربح 10 كؤوس' }, check: (_s, d) => (d.trophies ?? []).length >= 10 },
  { id: 'koala', emoji: '🐨', name: { en: 'Koala', ar: 'كوالا' }, hint: { en: 'Share a result', ar: 'شارك نتيجة' }, check: (_s, d) => (d.trophyStats?.shared ?? 0) >= 1 },
  // Added in 1.12
  { id: 'butterfly', emoji: '🦋', name: { en: 'Butterfly', ar: 'فراشة' }, hint: { en: 'Finish Windy Hills', ar: 'أنهِ التلال العاصفة' }, check: (_s, d) => worldDone(d, 51, 60) },
  // Added in 1.14
  { id: 'lizard', emoji: '🦎', name: { en: 'Lizard', ar: 'سحلية' }, hint: { en: 'Finish Golden Terrace', ar: 'أنهِ المدرّجات الذهبية' }, check: (_s, d) => worldDone(d, 61, 70) },
  // Added in 1.18
  { id: 'owl', emoji: '🦉', name: { en: 'Owl', ar: 'بومة' }, hint: { en: 'Finish Moonlit Garden', ar: 'أنهِ حديقة القمر' }, check: (_s, d) => worldDone(d, 71, 80) },
  // Added in 1.21
  { id: 'hedgehog', emoji: '🦔', name: { en: 'Hedgehog', ar: 'قنفذ' }, hint: { en: 'Finish Mushroom Woods', ar: 'أنهِ غابة الفطر' }, check: (_s, d) => worldDone(d, 81, 90) },
  // Added in 1.23
  { id: 'duck', emoji: '🦆', name: { en: 'Duck', ar: 'بطة' }, hint: { en: 'Finish River Valley', ar: 'أنهِ وادي النهر' }, check: (_s, d) => worldDone(d, 91, 100) }
];

export function stats(d: SaveData = load()): Stats {
  const s = d.stats ?? {};
  const grown = s.grown ?? [];
  return {
    merges: s.merges ?? 0,
    grown: [0, 1, 2, 3, 4, 5].map(i => grown[i] ?? 0),
    dailyWins: s.dailyWins ?? 0,
    bestStreak: s.bestStreak ?? 0,
    familyGames: s.familyGames ?? 0
  };
}

export function unlockedIds(d: SaveData = load()): string[] { return d.visitors ?? []; }

/** Change the stats, save, and return any visitors that just arrived. */
export function updateStats(change: (s: Stats) => void): Visitor[] {
  const d = load();
  const s = stats(d);
  change(s);
  d.stats = s;
  const have = new Set(unlockedIds(d));
  const fresh = VISITORS.filter(v => !have.has(v.id) && v.check(s, d));
  d.visitors = [...have, ...fresh.map(v => v.id)];
  save(d);
  return fresh;
}

export const recordMerge = (level: number) => updateStats(s => { s.merges++; s.grown[level]++; });

/** Re-check visitors without changing stats (after trophies, Zen, shares, trapping) */
export const checkVisitors = () => updateStats(() => {});
