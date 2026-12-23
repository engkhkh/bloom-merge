import Phaser from 'phaser';
import { drawBackground, button, ts } from '../art';
import { t, isRTL } from '../i18n';
import { ITEMS } from '../objects/MergeLogic';
import { Custom, LIMITS, newSeed, toCode, fromCode, difficulty, cycleTile, EMPTY_TILES, WIND_PATTERNS, WIND_EVERY, ringPairs, MAX_RINGS } from '../custom';

const ARROWS: Record<string, string> = { r: '➡️', l: '⬅️', u: '⬆️', d: '⬇️' };
import { drawRock, drawIce, drawSunPatch, drawFairyRing, RING_COLORS } from '../art';
import { startMusic, Sfx } from '../audio';

const DIFF_COLORS = ['#2f9a3a', '#c99700', '#e0762b', '#c0392b'];

export class EditorScene extends Phaser.Scene {
  private c!: Custom;
  private codeText!: Phaser.GameObjects.Text;
  private diffText!: Phaser.GameObjects.Text;
  private codeInput?: HTMLInputElement;

  constructor() { super('Editor'); }

  init(data: { custom?: Custom }) {
    this.c = data.custom ?? { goalLevel: 3, goalCount: 2, moves: 40, startSeeds: 8, seed: newSeed() };
  }

  create() {
    const s = t();
    const w = this.scale.width;
    drawBackground(this);
    this.events.once('shutdown', () => this.closeInput());

    const back = this.add.text(isRTL() ? w - 24 : 24, 18, s.menu, ts(24, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 5 }))
      .setOrigin(isRTL() ? 1 : 0, 0).setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.scene.start('Menu'));

    this.add.text(w / 2, 82, s.editorTitle, ts(44, '#ffffff', { fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 9 })).setOrigin(0.5);

    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.9); panel.fillRoundedRect(30, 130, w - 60, 420, 26);  // 5 setting rows + difficulty

    // One row per setting: label, minus, value, plus
    const rows: { label: string; key: keyof typeof LIMITS; step: number; show: () => string }[] = [
      { label: s.edGoal, key: 'goalLevel', step: 1, show: () => `${ITEMS[this.c.goalLevel]}` },
      { label: s.edCount, key: 'goalCount', step: 1, show: () => `${this.c.goalCount}` },
      { label: s.edMoves, key: 'moves', step: 5, show: () => `${this.c.moves}` },
      { label: s.edSeeds, key: 'startSeeds', step: 1, show: () => `${this.c.startSeeds} ${ITEMS[0]}` }
    ];
    rows.forEach((r, i) => {
      const y = 172 + i * 68;
      const lx = isRTL() ? w - 56 : 56;
      this.add.text(lx, y, r.label, ts(24, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(isRTL() ? 1 : 0, 0.5);
      const cx = isRTL() ? 160 : w - 160;
      const val = this.add.text(cx, y, r.show(), ts(r.key === 'goalLevel' ? 40 : 30, '#5a3b22', { fontStyle: 'bold', rtl: false })).setOrigin(0.5);
      const change = (d: number) => {
        const [a, b] = LIMITS[r.key];
        this.c[r.key] = Math.min(b, Math.max(a, this.c[r.key] + d * r.step));
        val.setText(r.show());
        this.refresh();
      };
      button(this, cx - 82, y, '−', () => change(-1), 52, 0x7d8f79);
      button(this, cx + 82, y, '+', () => change(1), 52, 0x4e8a46);
    });

    // Wind (like World 6): Off or a gust every 2–6 moves; tap the arrows to change the directions
    {
      const y = 172 + 4 * 68;
      const lx = isRTL() ? w - 56 : 56;
      this.add.text(lx, y - 12, s.edWind, ts(24, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(isRTL() ? 1 : 0, 0.5);
      const arrows = this.add.text(lx, y + 18, '', ts(18, '#3f7fbf', { fontStyle: 'bold', rtl: false }))
        .setOrigin(isRTL() ? 1 : 0, 0.5).setInteractive({ useHandCursor: true });
      const cx = isRTL() ? 160 : w - 160;
      const val = this.add.text(cx, y, '', ts(26, '#5a3b22', { fontStyle: 'bold', rtl: false })).setOrigin(0.5);
      const show = () => {
        const on = !!this.c.windEvery;
        val.setText(on ? `🌬️ ${this.c.windEvery}` : s.edWindOff);
        arrows.setText(on ? `${[...(this.c.windDirs || 'rdlu')].map(d => ARROWS[d]).join('')}  🔄` : '').setVisible(on);
        this.refresh();
      };
      const change = (d: number) => {
        const now = this.c.windEvery ?? 0;
        let next = now === 0 ? (d > 0 ? WIND_EVERY[0] : 0) : now + d;
        if (next < WIND_EVERY[0]) next = 0;
        next = Math.min(WIND_EVERY[1], next);
        if (next) { this.c.windEvery = next; this.c.windDirs = this.c.windDirs || 'rdlu'; }
        else { delete this.c.windEvery; delete this.c.windDirs; }
        show();
      };
      arrows.on('pointerup', () => {
        const k = WIND_PATTERNS.indexOf((this.c.windDirs || 'rdlu') as typeof WIND_PATTERNS[number]);
        this.c.windDirs = WIND_PATTERNS[(k + 1) % WIND_PATTERNS.length];
        Sfx.pick(); show();
      });
      button(this, cx - 82, y, '−', () => change(-1), 52, 0x7d8f79);
      button(this, cx + 82, y, '+', () => change(1), 52, 0x4e8a46);
      this.time.delayedCall(0, show);
    }

    this.diffText = this.add.text(w / 2, 522, '', ts(22, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5);

    // Share code
    this.codeText = this.add.text(w / 2, 590, '', ts(30, '#ffffff', {
      fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 6, rtl: false
    })).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.codeText.on('pointerup', () => this.copy());

    button(this, w / 2, 660, s.edPlay, () => {
      startMusic();
      this.scene.start('Game', { levelId: -2, custom: this.c });
    }, 340, 0xe0762b);
    button(this, w / 2 - 116, 738, s.edCopy, () => this.copy(), 108, 0x3f7fbf);
    button(this, w / 2, 738, s.edNewBoard, () => { this.c.seed = newSeed(); this.refresh(); }, 108, 0x8e5bd6);
    button(this, w / 2 + 116, 738, s.edObstacles, () => this.openObstacles(), 108, 0x6b737b);
    button(this, w / 2, 812, s.edEnter, () => this.openInput(), 340, 0xd6457a);

    this.refresh();
  }

  private refresh() {
    const s = t();
    const d = difficulty(this.c);
    this.diffText.setText(`${s.edDifficulty}: ${s.edLevels[d]}`).setColor(DIFF_COLORS[d]);
    this.codeText.setText(toCode(this.c)).setScale(1);
    if (this.codeText.width > this.scale.width - 40) this.codeText.setScale((this.scale.width - 40) / this.codeText.width);
  }

  private copy() {
    const code = toCode(this.c);
    const done = () => this.flash(t().edCopied);
    try {
      navigator.clipboard.writeText(code).then(done, () => this.flash(code));
    } catch { this.flash(code); }
  }

  private flash(msg: string) {
    const w = this.scale.width;
    const tip = this.add.text(w / 2, 545, msg, ts(20, '#ffffff', { backgroundColor: '#2f5d2a', padding: { x: 14, y: 6 }, align: 'center', wordWrap: { width: w - 60 } }))
      .setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: tip, alpha: 0, delay: 1400, duration: 400, onComplete: () => tip.destroy() });
  }

  /** A real text box over the canvas, so phones show their keyboard */
  private openInput() {
    if (this.codeInput) return;
    const s = t();
    const canvas = this.game.canvas.getBoundingClientRect();
    const scale = canvas.width / this.scale.width;
    const el = document.createElement('input');
    el.placeholder = 'BM-3-2-40-8-1234';
    el.autocapitalize = 'characters';
    el.setAttribute('aria-label', s.edEnter);
    Object.assign(el.style, {
      position: 'fixed', left: `${canvas.left + 60 * scale}px`, top: `${canvas.top + 860 * scale - 26}px`,
      width: `${(this.scale.width - 120) * scale}px`, height: '52px', fontSize: '20px', textAlign: 'center',
      border: '3px solid #d6457a', borderRadius: '26px', outline: 'none', zIndex: '10', boxSizing: 'border-box'
    });
    document.body.appendChild(el);
    this.codeInput = el;
    el.focus();
    const go = () => {
      const c = fromCode(el.value);
      if (!c) { el.style.borderColor = '#c0392b'; this.flash(s.edBadCode); return; }
      this.closeInput();
      this.scene.restart({ custom: c });
    };
    el.addEventListener('keydown', e => { if (e.key === 'Enter') go(); if (e.key === 'Escape') this.closeInput(); });
    el.addEventListener('blur', () => setTimeout(() => { if (this.codeInput && fromCode(el.value)) go(); else this.closeInput(); }, 150));
  }

  private closeInput() {
    this.codeInput?.remove();
    this.codeInput = undefined;
  }

  /** Paint rocks, weeds and ice on a 5×5 map: tap a cell to cycle empty → rock → weed → ice → sun → dark */
  private openObstacles() {
    const s = t();
    const w = this.scale.width, h = this.scale.height;
    const objs: Phaser.GameObjects.GameObject[] = [];
    objs.push(this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.5).setDepth(40).setInteractive());
    const card = this.add.graphics().setDepth(41);
    card.fillStyle(0xfff7d6, 1); card.fillRoundedRect(24, 110, w - 48, 700, 28);
    card.lineStyle(6, 0x6b737b, 1); card.strokeRoundedRect(24, 110, w - 48, 700, 28);
    objs.push(card);
    objs.push(this.add.text(w / 2, 150, s.edObstaclesTitle, ts(28, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(42));
    const help = this.add.text(w / 2, 176, s.edObstaclesHelp, ts(14, '#5a3b22', { align: 'center', wordWrap: { width: w - 90 } })).setOrigin(0.5, 0).setDepth(42);
    objs.push(help);

    const cell = 80, gap = 6, size = 5 * cell + 4 * gap;
    // the grid starts below the help text, however many lines it takes
    const x0 = (w - size) / 2, y0 = Math.max(240, Math.min(300, help.y + help.height + 10));
    let tiles = this.c.tiles ?? EMPTY_TILES;
    const layer: Phaser.GameObjects.GameObject[] = [];
    const draw = () => {
      layer.forEach(o => o.destroy()); layer.length = 0;
      for (let i = 0; i < 25; i++) {
        const cx = x0 + (i % 5) * (cell + gap) + cell / 2;
        const cy = y0 + Math.floor(i / 5) * (cell + gap) + cell / 2;
        const g = this.add.graphics().setDepth(42);
        g.fillStyle(0x7a5232, 1); g.fillRoundedRect(cx - cell / 2, cy - cell / 2, cell, cell, 12);
        layer.push(g);
        const tile = tiles[i];
        if (tile === 'F') {
          // rings pair up in reading order; the colour shows which twin it belongs to, grey = no twin yet
          const pairs = ringPairs(tiles);
          const k = pairs.findIndex(p => p.includes(i));
          const r = drawFairyRing(this, cx, cy, cell, Math.max(0, k)); r.setDepth(43); if (k < 0) r.setAlpha(0.45);
          layer.push(r, this.add.text(cx, cy, k < 0 ? '❔' : '🍄', { fontSize: '26px' }).setOrigin(0.5).setDepth(43));
        }
        if (tile === 'R') { const r = drawRock(this, cx, cy, cell); r.setDepth(43); layer.push(r); }
        if (tile === 'S') { const g2 = drawSunPatch(this, cx, cy, cell); g2.setDepth(43); layer.push(g2, this.add.text(cx, cy, '☀️', { fontSize: '30px' }).setOrigin(0.5).setDepth(43).setAlpha(0.8)); }
        if (tile === 'D') {
          const g3 = this.add.graphics().setDepth(43);
          g3.fillStyle(0x1d2148, 0.95); g3.fillRoundedRect(cx - cell / 2, cy - cell / 2, cell, cell, 12);
          g3.fillStyle(0xfff6c8, 0.85); [[-22, -20], [18, -24], [22, 16], [-16, 20]].forEach(([dx, dy]) => g3.fillCircle(cx + dx, cy + dy, 2));
          layer.push(g3, this.add.text(cx, cy, '🌙', { fontSize: '28px' }).setOrigin(0.5).setDepth(43));
        }
        if (tile === 'W') layer.push(this.add.text(cx, cy + 3, '🌿', { fontSize: '46px' }).setOrigin(0.5).setDepth(43));
        if (tile === 'I') {
          const c = this.add.container(cx, cy).setDepth(43);
          c.add(this.add.text(0, 0, '🌱', { fontSize: '40px' }).setOrigin(0.5));
          c.add(drawIce(this, cell));
          layer.push(c);
        }
        const hit = this.add.rectangle(cx, cy, cell, cell, 0xffffff, 0.001).setDepth(44).setInteractive({ useHandCursor: true });
        hit.on('pointerup', () => {
          let next = cycleTile(tiles, i);
          // keep at least 8 open cells so the puzzle can be played
          if ([...next].filter(x => x === '.' || x === 'S' || x === 'D' || x === 'F').length < 8) { Sfx.bad(); return; }
          // at most 3 pairs of fairy rings: skip past the ring when the board already has 6
          if (next[i] === 'F' && [...next].filter(x => x === 'F').length > MAX_RINGS) next = next.slice(0, i) + '.' + next.slice(i + 1);
          tiles = next; Sfx.pick(); draw();
        });
        layer.push(hit);
      }
    };
    draw();
    const done = button(this, w / 2 + 92, 750, s.edDone, () => {
      this.c.tiles = /[RWISDF]/.test(tiles) ? tiles : undefined;
      layer.forEach(o => o.destroy()); objs.forEach(o => o.destroy());
      this.refresh();
    }, 170, 0x4e8a46);
    const clear = button(this, w / 2 - 92, 750, s.edClear, () => { tiles = EMPTY_TILES; draw(); }, 170, 0x7d8f79);
    [done, clear].forEach(b => { b.container.setDepth(45); objs.push(b.container); });
  }
}
