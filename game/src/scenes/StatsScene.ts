import Phaser from 'phaser';
import { drawBackground, ts } from '../art';
import { t, isRTL } from '../i18n';
import { load } from '../save';
import { LEVELS } from '../levels';
import { TROPHIES } from '../trophies';
import { VISITORS, unlockedIds } from '../album';

/** My Stats: every number the garden keeps, on one page */
export class StatsScene extends Phaser.Scene {
  constructor() { super('Stats'); }

  create() {
    const s = t();
    const w = this.scale.width;
    const d = load();
    const st = d.stats ?? {};
    const ts2 = d.trophyStats ?? {};
    const grown = st.grown ?? [];
    drawBackground(this);

    const back = this.add.text(isRTL() ? w - 24 : 24, 18, s.statsBack, ts(24, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 5 }))
      .setOrigin(isRTL() ? 1 : 0, 0).setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.scene.start('Trophies'));
    this.add.text(w / 2, 74, s.statsTitle, ts(44, '#ffffff', { fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 9 })).setOrigin(0.5);

    const stars = Object.values(d.stars ?? {}).reduce((a, b) => a + b, 0);
    const levelsDone = Object.values(d.stars ?? {}).filter(v => v > 0).length;
    const n = (v: number | undefined) => (v ?? 0).toLocaleString('en-US')   // same digits as the rest of the game;
    const rows: [string, string, string][] = [
      ['⭐', `${n(stars)}/${n(LEVELS.length * 3)}`, s.statStars],
      ['🗺️', `${n(levelsDone)}/${n(LEVELS.length)}`, s.statLevels],
      ['🔀', n(st.merges), s.statMerges],
      ['💥', n(ts2.bestCombo), s.statCombo],
      ['🌻', n(grown[3]), s.statSunflowers],
      ['🍎', n(grown[5]), s.statApples],
      ['📅', n(st.dailyWins), s.statDaily],
      ['🔥', n(st.bestStreak), s.statStreak],
      ['🎀', n(d.ribbons), s.statRibbons],
      ['📜', n(ts2.quests), s.statQuests],
      ['∞', n(d.zenBest), s.statZen],
      ['🧺', n(ts2.harvests), s.statHarvests],
      ['🐹', n(ts2.trapped), s.statTrapped],
      ['👨‍👩‍👧', n(st.familyGames), s.statFamily],
      ['🏆', `${n((d.trophies ?? []).length)}/${n(TROPHIES.length)}`, s.statTrophies],
      ['📖', `${n(unlockedIds().length)}/${n(VISITORS.length)}`, s.statAnimals],
      ['💧', n(d.drops), s.statDrops],
      ['📤', n(ts2.shared), s.statShared]
    ];

    const cw = (w - 52) / 2, ch = 70, gap = 9;
    rows.forEach(([icon, value, label], i) => {
      const col = isRTL() ? 1 - (i % 2) : i % 2;
      const x = 18 + col * (cw + 16);
      const y = 124 + Math.floor(i / 2) * (ch + gap);
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.9); g.fillRoundedRect(x, y, cw, ch, 16);
      g.lineStyle(3, 0xb8d3ad, 1); g.strokeRoundedRect(x, y, cw, ch, 16);
      this.add.text(isRTL() ? x + cw - 30 : x + 30, y + ch / 2, icon, { fontSize: '28px' }).setOrigin(0.5);
      const tx = isRTL() ? x + cw - 58 : x + 58, org = isRTL() ? 1 : 0;
      this.add.text(tx, y + 8, value, ts(22, '#2f5d2a', { fontStyle: 'bold', rtl: false })).setOrigin(org, 0);
      this.add.text(tx, y + 40, label, ts(14, '#5f6f5b', { wordWrap: { width: cw - 66 } })).setOrigin(org, 0);
    });
  }
}
