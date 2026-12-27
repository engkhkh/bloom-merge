import Phaser from 'phaser';
import { drawBackground, ts } from '../art';
import { t, isRTL } from '../i18n';
import { load } from '../save';
import { LEVELS, LEVELS_PER_WORLD } from '../levels';
import { Sfx } from '../audio';
import { setMenuPage } from './MenuScene';

const WORLD_ICONS = ['🌼', '🪨', '❄️', '🌿', '🐹', '🌬️', '☀️', '🌙', '🍄', '🌊'];
const WORLD_COLORS = [0xfff3c4, 0xe3e6ea, 0xdff4ff, 0xd9f2c4, 0xf6e0c4, 0xe6f0ff, 0xffe9a8, 0x2c3266, 0xf4d9e6, 0xd2ecfa];

/** World Map: every world at a glance; tap one to jump to its levels */
export class WorldMapScene extends Phaser.Scene {
  constructor() { super('WorldMap'); }

  create() {
    const s = t();
    const w = this.scale.width;
    const d = load();
    drawBackground(this);

    const back = this.add.text(isRTL() ? w - 24 : 24, 18, s.menu, ts(24, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 5 }))
      .setOrigin(isRTL() ? 1 : 0, 0).setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.scene.start('Menu'));
    this.add.text(w / 2, 74, s.mapTitle, ts(44, '#ffffff', { fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 9 })).setOrigin(0.5);

    const worlds = Math.ceil(LEVELS.length / LEVELS_PER_WORLD);
    const totalStars = Object.values(d.stars ?? {}).reduce((a, b) => a + b, 0);
    this.add.text(w / 2, 122, s.mapStars(totalStars, LEVELS.length * 3), ts(18, '#2f5d2a', {
      fontStyle: 'bold', backgroundColor: '#ffffffcc', padding: { x: 12, y: 4 }
    })).setOrigin(0.5);

    const cw = (w - 52) / 2, ch = 160, gap = 14;
    for (let k = 0; k < worlds; k++) {
      const col = isRTL() ? 1 - (k % 2) : k % 2;
      const x = 18 + col * (cw + 16);
      const y = 150 + Math.floor(k / 2) * (ch + gap);
      const levels = LEVELS.slice(k * LEVELS_PER_WORLD, (k + 1) * LEVELS_PER_WORLD);
      const locked = levels[0].id > d.unlocked;
      const stars = levels.reduce((n, l) => n + (d.stars[l.id] ?? 0), 0);
      const done = levels.filter(l => (d.stars[l.id] ?? 0) > 0).length;
      const night = k === 7;
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.18); g.fillRoundedRect(x, y + 5, cw, ch, 22);
      g.fillStyle(locked ? 0xc9d3c5 : WORLD_COLORS[k] ?? 0xffffff, 1); g.fillRoundedRect(x, y, cw, ch, 22);
      g.lineStyle(4, locked ? 0x9aa696 : 0xe0a526, 1); g.strokeRoundedRect(x, y, cw, ch, 22);
      const ink = night && !locked ? '#ffffff' : '#2f5d2a';
      this.add.text(x + cw / 2, y + 36, locked ? '🔒' : WORLD_ICONS[k] ?? '🌱', { fontSize: '40px' }).setOrigin(0.5).setAlpha(locked ? 0.7 : 1);
      this.add.text(x + cw / 2, y + 76, s.mapWorld(k + 1), ts(15, ink, { rtl: false })).setOrigin(0.5);
      this.add.text(x + cw / 2, y + 98, s.worldNames[k] ?? '', ts(19, ink, { fontStyle: 'bold' })).setOrigin(0.5);
      // stars and a progress bar of finished levels
      this.add.text(x + cw / 2, y + 124, `⭐ ${stars}/${levels.length * 3}`, ts(16, ink, { rtl: false })).setOrigin(0.5);
      const bw = cw - 40, bx = x + 20, by = y + 142;
      g.fillStyle(0xffffff, 0.7); g.fillRoundedRect(bx, by, bw, 8, 4);
      if (done > 0) { g.fillStyle(0x4e8a46, 1); g.fillRoundedRect(isRTL() ? bx + bw - bw * done / levels.length : bx, by, Math.max(8, bw * done / levels.length), 8, 4); }
      if (!locked) {
        const hit = this.add.zone(x + cw / 2, y + ch / 2, cw, ch).setInteractive({ useHandCursor: true });
        hit.on('pointerup', () => { Sfx.pick(); setMenuPage(k); this.scene.start('Menu'); });
      }
    }
  }
}
