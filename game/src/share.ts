// Share a result as a short message (Wordle-style). Phones open their share sheet; elsewhere it is copied.
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { ITEMS } from './objects/MergeLogic';

export const GAME_URL = 'https://engkhkh.github.io/bloom-merge/';

export interface DailyResult { date: string; won: boolean; stars: number; score: number; streak: number; best: number; lang: 'en' | 'ar'; }
export interface ZenResult { score: number; best: number; topPlant: number; lang: 'en' | 'ar'; }

/** The plant chain up to the biggest plant grown, e.g. 🌰🌱🌷🌻 */
const chain = (top: number) => ITEMS.slice(0, Math.max(1, top + 1)).join('');

export function dailyText(r: DailyResult): string {
  const stars = r.won ? '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : '🍂';
  if (r.lang === 'ar') {
    return [
      `🌻 حديقة الدمج · تحدي اليوم ${r.date}`,
      `${stars} ${r.score} نقطة${r.streak > 1 ? ` · 🔥 ${r.streak} أيام متتالية` : ''}`,
      `العب نفس اللغز: ${GAME_URL}`
    ].join('\n');
  }
  return [
    `🌻 Bloom Merge Daily · ${r.date}`,
    `${stars} ${r.score} points${r.streak > 1 ? ` · 🔥 ${r.streak}-day streak` : ''}`,
    `Play the same puzzle: ${GAME_URL}`
  ].join('\n');
}

export interface WeeklyResult { week: string; won: boolean; stars: number; score: number; ribbons: number; lang: 'en' | 'ar'; }

export function weeklyText(r: WeeklyResult): string {
  const stars = r.won ? '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : '🍂';
  if (r.lang === 'ar') {
    return [
      `🎀 حديقة الدمج · معرض الحديقة الأسبوعي ${r.week}`,
      `${stars} ${r.score} نقطة${r.ribbons > 0 ? ` · 🎀 ${r.ribbons}` : ''}`,
      `العب نفس اللغز: ${GAME_URL}`
    ].join('\n');
  }
  return [
    `🎀 Bloom Merge Garden Show · ${r.week}`,
    `${stars} ${r.score} points${r.ribbons > 0 ? ` · 🎀 ${r.ribbons} ribbon${r.ribbons === 1 ? '' : 's'}` : ''}`,
    `Play the same puzzle: ${GAME_URL}`
  ].join('\n');
}

export function zenText(r: ZenResult): string {
  if (r.lang === 'ar') {
    return [`🧘 حديقة الدمج · الحديقة الهادئة`, `${chain(r.topPlant)} ${r.score} نقطة (أفضل نتيجة ${r.best})`, `هل تستطيع التغلب علي؟ ${GAME_URL}`].join('\n');
  }
  return [`🧘 Bloom Merge · Zen Garden`, `${chain(r.topPlant)} ${r.score} points (best ${r.best})`, `Can you beat me? ${GAME_URL}`].join('\n');
}

/** Returns how it went so the screen can say "Shared!" or "Copied!" */
export async function shareText(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (Capacitor.isNativePlatform()) { await Share.share({ text }); return 'shared'; }
    if (navigator.share) { await navigator.share({ text }); return 'shared'; }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'failed'; // the player closed the share sheet
  }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch { return 'failed'; }
}
