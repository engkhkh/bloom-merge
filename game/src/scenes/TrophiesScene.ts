import Phaser from 'phaser';
import { drawBackground, ts } from '../art';
import { t, lang, isRTL } from '../i18n';
import { load } from '../save';
import { TROPHIES } from '../trophies';

export class TrophiesScene extends Phaser.Scene {
  constructor() { super('Trophies'); }

  create() {
    const s = t();
    const L = lang();
    const w = this.scale.width;
    const d = load();
    const earned = new Set(d.trophies ?? []);
    drawBackground(this);
    // the background stays put while the cards scroll
    this.children.list.forEach(o => (o as unknown as Phaser.GameObjects.Components.ScrollFactor).setScrollFactor?.(0));

    const back = this.add.text(isRTL() ? w - 24 : 24, 18, s.menu, ts(24, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 5 }))
      .setOrigin(isRTL() ? 1 : 0, 0).setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.scene.start('Menu'));
    back.setScrollFactor(0).setDepth(10);
    const stats = this.add.text(isRTL() ? 24 : w - 24, 18, s.statsOpen, ts(22, '#ffffff', {
      fontStyle: 'bold', backgroundColor: '#3f7fbf', padding: { x: 12, y: 4 } }))
      .setOrigin(isRTL() ? 0 : 1, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(10);
    stats.on('pointerup', () => this.scene.start('Stats'));
    this.add.text(w / 2, 74, s.trophiesTitle, ts(44, '#ffffff', { fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 9 })).setOrigin(0.5);
    this.add.text(w / 2, 122, s.trophiesCount(earned.size, TROPHIES.length), ts(18, '#2f5d2a', {
      fontStyle: 'bold', backgroundColor: '#ffffffcc', padding: { x: 12, y: 4 }
    })).setOrigin(0.5);

    // Two columns of cards
    const cw = (w - 52) / 2, ch = 74, gap = 10;
    TROPHIES.forEach((tr, i) => {
      const col = isRTL() ? 1 - (i % 2) : i % 2;
      const x = 18 + col * (cw + 16);
      const y = 150 + Math.floor(i / 2) * (ch + gap);
      const got = earned.has(tr.id);
      const [cur, need] = tr.progress(d);
      const g = this.add.graphics();
      g.fillStyle(got ? 0xfff3c4 : 0xffffff, got ? 1 : 0.88); g.fillRoundedRect(x, y, cw, ch, 16);
      g.lineStyle(3, got ? 0xe0a526 : 0xb8c2b4, 1); g.strokeRoundedRect(x, y, cw, ch, 16);

      const ix = isRTL() ? x + cw - 30 : x + 30;
      const icon = this.add.text(ix, y + ch / 2, tr.icon, { fontSize: '30px' }).setOrigin(0.5);
      if (!got) icon.setAlpha(0.4);
      const tx = isRTL() ? x + cw - 58 : x + 58;
      const org = isRTL() ? 1 : 0;
      this.add.text(tx, y + 10, L === 'ar' ? tr.ar : tr.en, ts(15, '#2f5d2a', { fontStyle: 'bold', wordWrap: { width: cw - 70 } }))
        .setOrigin(org, 0);

      // progress bar or a tick
      if (got) {
        this.add.text(tx, y + ch - 24, '✓ 🏆', ts(15, '#c97a00', { fontStyle: 'bold' })).setOrigin(org, 0);
      } else {
        const bw = cw - 70, bx = isRTL() ? x + cw - 58 - bw : x + 58;
        const p = Math.min(1, cur / need);
        g.fillStyle(0xdfe8da, 1); g.fillRoundedRect(bx, y + ch - 20, bw, 10, 5);
        g.fillStyle(0x4e8a46, 1);
        if (p > 0) g.fillRoundedRect(isRTL() ? bx + bw - Math.max(10, bw * p) : bx, y + ch - 20, Math.max(10, bw * p), 10, 5);
        this.add.text(isRTL() ? bx : bx + bw, y + ch - 36, `${Math.min(cur, need)}/${need}`, ts(12, '#5f6f5b', { rtl: false }))
          .setOrigin(isRTL() ? 0 : 1, 0);
      }
    });

    // Scroll when the cards don't fit: drag or mouse wheel
    const bottom = 150 + Math.ceil(TROPHIES.length / 2) * (ch + gap) + 20;
    const h = this.scale.height;
    if (bottom > h) {
      const cam = this.cameras.main;
      cam.setBounds(0, 0, w, bottom);
      // a bar behind Menu and My Stats, so cards scroll under it
      this.add.rectangle(w / 2, 30, w, 60, 0x6fbf5f, 0.92).setScrollFactor(0).setDepth(9);
      let lastY: number | null = null;
      this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { lastY = p.y; });
      this.input.on('pointerup', () => { lastY = null; });
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        if (lastY === null || !p.isDown) return;
        cam.scrollY += lastY - p.y; lastY = p.y;
      });
      this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => { cam.scrollY += dy * 0.6; });
      const more = this.add.text(w / 2, h - 22, s.scrollMore, ts(16, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 4 }))
        .setOrigin(0.5).setScrollFactor(0).setDepth(10);
      this.tweens.add({ targets: more, y: h - 28, yoyo: true, repeat: -1, duration: 700 });
      this.events.on('postupdate', () => more.setVisible(cam.scrollY < bottom - h - 4));
    }
  }
}
