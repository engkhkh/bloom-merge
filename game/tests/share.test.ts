import { describe, it, expect } from 'vitest';
import { dailyText, zenText, GAME_URL } from '../src/share';

describe('Share messages', () => {
  it('Daily win shows stars, score, streak and the link', () => {
    const t = dailyText({ date: '2026-12-06', won: true, stars: 2, score: 1240, streak: 5, best: 1240, lang: 'en' });
    expect(t).toContain('Bloom Merge Daily · 2026-12-06');
    expect(t).toContain('⭐⭐☆ 1240 points · 🔥 5-day streak');
    expect(t).toContain(GAME_URL);
  });
  it('Daily loss and no streak stay short', () => {
    const t = dailyText({ date: '2026-12-06', won: false, stars: 0, score: 300, streak: 0, best: 300, lang: 'en' });
    expect(t).toContain('🍂 300 points');
    expect(t).not.toContain('streak');
  });
  it('Arabic messages are in Arabic', () => {
    expect(dailyText({ date: '2026-12-06', won: true, stars: 3, score: 900, streak: 2, best: 900, lang: 'ar' })).toContain('تحدي اليوم');
    expect(zenText({ score: 5000, best: 7000, topPlant: 3, lang: 'ar' })).toContain('الحديقة الهادئة');
  });
  it('Zen shows the plants grown so far', () => {
    expect(zenText({ score: 5000, best: 7000, topPlant: 3, lang: 'en' })).toContain('🌰🌱🌷🌻 5000 points (best 7000)');
  });
});
