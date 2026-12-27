import Phaser from 'phaser';
import { Board, ITEMS, Wind } from '../objects/MergeLogic';
import { LEVELS, Level, windDir } from '../levels';
import { load, save } from '../save';
import { drawBackground, drawBoardBed, drawCell, drawRock, drawIce, drawSunPatch, drawFairyRing, RING_COLORS, drawRiver, makeBadge, button, ts, FONT, showStory, trophyToast } from '../art';
import { Sfx, buzz, setMusicTheme } from '../audio';
import { themeFor } from '../music';
import { season } from '../season';
import { motionOK } from '../settings';
import { t, isRTL, lang } from '../i18n';
import { dailyLevel, dailySeed, seededRandom, recordDaily, dailyStatus, dailyAlbum, todayKey } from '../daily';
import { recordMerge, updateStats, checkVisitors, Visitor } from '../album';
import { Custom, toLevel } from '../custom';
import { track, drops, addDrops, Quest } from '../quests';
import { beatFor, seen, markSeen, Beat } from '../story';
import { checkTrophies, recordCombo, bumpTrophyStat } from '../trophies';
import { shareText, dailyText, zenText, weeklyText } from '../share';
import { weeklyLevel, weeklySeed, weeklyMusicLevel, recordWeekly, weeklyStatus, weekKey, WEEKLY_DROPS } from '../weekly';

const ARROWS: Record<Wind, string> = { r: '➡️', l: '⬅️', u: '⬆️', d: '⬇️' };

const HEARTS = ['❤️', '💙', '💛', '💚'];
const P_COLORS = ['#d63b3b', '#2f6fd6', '#c99700', '#2f9a3a'];

const SIZE = 5;
const CELL = 92;
const GAP = 8;

type Tile = Phaser.GameObjects.Container;

interface Snapshot { cells: (number | null)[]; frozen: number[]; dark: number[]; weeds: number[]; critters: number[]; movesMade: number; score: number; movesLeft: number; }

export class GameScene extends Phaser.Scene {
  private board!: Board;
  private level!: Level;
  private kidMode = false;
  private movesLeft = 0;
  private score = 0;
  private tiles: (Tile | null)[] = [];
  private originX = 0;
  private originY = 0;
  private hud!: Phaser.GameObjects.Text;
  private history: Snapshot[] = [];
  private undosLeft = 0;
  private undoBtn?: Phaser.GameObjects.Text;
  private waterBtn?: Phaser.GameObjects.Text;
  private waterArmed = false;
  private streak = 0;
  private movesMade = 0;
  private windText?: Phaser.GameObjects.Text;   // World 6: which way the next gust blows, and when
  private gusting = false;
  private sunText?: Phaser.GameObjects.Text;
  private darkSprites = new Map<number, Phaser.GameObjects.GameObject>();   // World 8 night overlays    // World 7: moves until the sun shines
  private weedSprites = new Map<number, Phaser.GameObjects.Text>();
  private critterSprites = new Map<number, Phaser.GameObjects.Text>();
  private goalText!: Phaser.GameObjects.Text;
  private finished = false;
  private daily = false;
  private weekly = false;   // Weekly Garden Show
  private rng: () => number = Math.random;
  private custom: Custom | null = null;
  private zen = false;          // ∞ Zen Garden: endless, play until the board is full
  private family = 0;          // number of players in Family Garden (0 = normal game)
  private turn = 0;
  private pScores: number[] = [];
  private toastQueue: Visitor[] = [];
  private toasting = false;
  private lastAction = 0;
  private hintTween?: Phaser.Tweens.Tween;
  private tutorial?: Phaser.GameObjects.GameObject[];

  constructor() { super('Game'); }

  init(data: { levelId: number; daily?: boolean; weekly?: boolean; family?: number; custom?: Custom; zen?: boolean }) {
    this.zen = !!data.zen;
    this.daily = !!data.daily;
    this.weekly = !!data.weekly;
    this.custom = data.custom ?? null;
    this.family = data.family ?? 0;
    this.turn = 0;
    this.pScores = new Array(this.family).fill(0);
    this.toastQueue = [];
    this.toasting = false;
    this.level = this.zen
      ? { id: -3, goalLevel: 99, goalCount: 1, moves: Infinity, startSeeds: 6 }
      : this.family
      ? { id: -1, goalLevel: 5, goalCount: 99, moves: this.family * 10, startSeeds: 10 }
      : this.custom ? toLevel(this.custom)
      : this.daily ? dailyLevel() : this.weekly ? weeklyLevel() : LEVELS.find(l => l.id === data.levelId) ?? LEVELS[0];
    // The daily puzzle is the same for everyone, so it uses a seeded generator and no Kid Mode
    this.rng = this.custom ? seededRandom(this.custom.seed) : this.daily ? seededRandom(dailySeed()) : this.weekly ? seededRandom(weeklySeed()) : Math.random;
    this.kidMode = this.daily || this.weekly || this.family || this.zen ? false : load().kidMode;
    this.movesLeft = this.level.moves;
    this.score = 0;
    this.finished = false;
  }

  create() {
    const w = this.scale.width;
    drawBackground(this);
    setMusicTheme(themeFor({ levelId: this.weekly ? weeklyMusicLevel() : this.custom || this.daily || this.family ? 1 : this.level.id, zen: this.zen, season: season() }));
    this.board = new Board(SIZE, this.rng);
    this.board.harvest = this.zen;
    const boardPx = SIZE * CELL + (SIZE - 1) * GAP;
    this.originX = (w - boardPx) / 2;
    this.originY = 270;

    // Top panel
    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.85); panel.fillRoundedRect(20, 70, w - 40, 150, 24);
    const s = t();
    const back = this.add.text(isRTL() ? w - 24 : 24, 18, s.menu, ts(24, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 5 }))
      .setOrigin(isRTL() ? 1 : 0, 0);
    back.setInteractive({ useHandCursor: true }).on('pointerup', () => this.scene.start('Menu'));
    this.add.text(w / 2, 36, this.zen ? s.zenTitle : this.family ? s.familyTitle : this.custom ? s.customTitle : this.daily ? s.dailyTitle : this.weekly ? s.weeklyTitle : s.level(this.level.id), ts(34, '#ffffff', {
      fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 7
    })).setOrigin(0.5);
    this.goalText = this.add.text(w / 2, 112, '', ts(28, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5);
    this.hud = this.add.text(w / 2, 172, '', ts(24, '#5a3b22')).setOrigin(0.5);

    // Undo: 3 per level (unlimited in Kid Mode). Not in the Daily Challenge or Family Garden, to keep them fair.
    this.history = [];
    this.undosLeft = this.kidMode ? Infinity : 3;
    if (!this.daily && !this.weekly && !this.family) {
      this.undoBtn = this.add.text(isRTL() ? 46 : w - 46, 172, '', ts(22, '#ffffff', {
        fontStyle: 'bold', backgroundColor: '#3f7fbf', padding: { x: 12, y: 4 }, rtl: false
      })).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.undoBtn.on('pointerup', () => this.undo());
    } else this.undoBtn = undefined;

    // Magic Water (wild card): tap the button, then tap any plant to grow it one size. Free move.
    this.streak = 0;
    this.waterArmed = false;
    if (!this.daily && !this.weekly && !this.family) {
      this.waterBtn = this.add.text(isRTL() ? w - 46 : 46, 172, '', ts(22, '#ffffff', {
        fontStyle: 'bold', backgroundColor: '#2f8fd6', padding: { x: 12, y: 4 }, rtl: false
      })).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.waterBtn.on('pointerup', () => this.toggleWater());
    } else this.waterBtn = undefined;

    // Garden bed
    drawBoardBed(this, this.originX, this.originY, boardPx);
    for (let i = 0; i < SIZE * SIZE; i++) {
      const { x, y } = this.cellPos(i);
      drawCell(this, x, y, CELL);
    }

    // Rocks block cells (World 2 levels)
    this.board.blocked = new Set(this.level.rocks ?? []);
    this.board.blocked.forEach(i => { const { x, y } = this.cellPos(i); drawRock(this, x, y, CELL); });
    // Sunny patches (World 7 levels)
    this.board.sunny = new Set(this.level.sun ?? []);
    this.board.sunny.forEach(i => { const { x, y } = this.cellPos(i); drawSunPatch(this, x, y, CELL); });
    // The river (World 10 levels): water squares with arrows pointing downstream
    this.board.river = [...(this.level.river ?? [])];
    this.board.river.forEach((i, k) => {
      const { x, y } = this.cellPos(i);
      const next = this.board.river[k + 1];
      const dir = next === undefined ? null : next === i + 1 ? 'r' : next === i - 1 ? 'l' : next > i ? 'd' : 'u';
      drawRiver(this, x, y, CELL, dir);
    });
    // Fairy rings (World 9 levels): matching colours show the pairs
    this.board.setRings(this.level.rings ?? []);
    (this.level.rings ?? []).forEach(([a, b], k) => [a, b].forEach(i => {
      const { x, y } = this.cellPos(i);
      drawFairyRing(this, x, y, CELL, k);
      // a corner marker stays visible when a plant covers the ring
      const mx = x - CELL / 2 + 13, my = y - CELL / 2 + 13;
      this.add.circle(mx, my, 11, RING_COLORS[k % RING_COLORS.length], 1).setStrokeStyle(2, 0xffffff).setDepth(6);
      this.add.text(mx, my, '🍄', { fontSize: '12px' }).setOrigin(0.5).setDepth(7);
    }));
    // Dark squares (World 8 levels)
    this.board.dark = new Set(this.level.dark ?? []);
    this.darkSprites = new Map();
    this.drawDark();
    // Weeds (World 4 levels)
    this.movesMade = 0;
    this.weedSprites = new Map();
    this.board.weeds = new Set(this.level.weeds ?? []);
    this.board.weeds.forEach(i => this.drawWeed(i, false));
    // Hamsters (World 5 levels)
    this.critterSprites = new Map();
    this.board.critters = new Set(this.level.critters ?? []);
    this.board.critters.forEach(i => this.drawCritter(i));
    // Wind (World 6 levels): show which way the next gust blows
    this.gusting = false;
    // with both sun and wind, the two countdowns sit side by side
    const both = !!(this.level.windEvery && this.level.sunEvery);
    const half = (first: boolean) => (both ? w * (first !== isRTL() ? 0.27 : 0.73) : w / 2);
    this.windText = this.level.windEvery
      ? this.add.text(half(false), 248, '', ts(both ? 16 : 20, '#ffffff', { fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 5 })).setOrigin(0.5).setDepth(5)
      : undefined;
    this.sunText = this.level.sunEvery
      ? this.add.text(half(true), 248, '', ts(both ? 16 : 20, '#ffffff', { fontStyle: 'bold', stroke: '#b06a00', strokeThickness: 5 })).setOrigin(0.5).setDepth(5)
      : undefined;
    // Frozen plants (World 3 levels)
    for (const [cell, lvl] of this.level.ice ?? []) { this.board.cells[cell] = lvl; this.board.frozen.add(cell); }

    this.tiles = new Array(SIZE * SIZE).fill(null);
    this.board.frozen.forEach(i => this.makeTile(i));
    for (let i = 0; i < this.level.startSeeds; i++) this.spawnTile();

    this.add.text(w / 2, 835, this.family ? s.familyHint : s.hint, ts(19, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 4 })).setOrigin(0.5);

    this.input.on('dragstart', (_p: Phaser.Input.Pointer, obj: Tile) => {
      if (this.finished) return;
      this.stopHint();
      this.lastAction = this.time.now;
      obj.setDepth(10).setScale(1.15);
      Sfx.pick();
    });
    this.input.on('drag', (_p: Phaser.Input.Pointer, obj: Tile, x: number, y: number) => {
      if (!this.finished) obj.setPosition(x, y);
    });
    this.input.on('dragend', (p: Phaser.Input.Pointer, obj: Tile) => {
      const cell = obj.getData('cell') as number;
      if (this.waterArmed && this.cellAt(p.worldX, p.worldY) === cell) { this.useWater(obj, cell); return; }
      this.handleDrop(obj, p.worldX, p.worldY);
    });

    this.updateHud();

    // Gentle hint: after 7 s without a move, wiggle two plants that can merge
    this.lastAction = this.time.now;
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.maybeHint() });
    // Story beat before the first level of each world, then the tutorial on level 1
    const intro = !this.family && !this.daily && !this.weekly && !this.custom ? beatFor('before', this.level.id) : undefined;
    this.withStory(intro, () => {
      if (this.level.id === 1 && !this.family && !load().tutorialDone) this.time.delayedCall(600, () => this.showTutorial());
    });
    if (this.zen || this.weekly || [11, 21, 31, 41, 51, 61, 71, 81, 91].includes(this.level.id)) {
      const tip = this.add.text(this.scale.width / 2, 238, this.zen ? t().zenTip : this.weekly ? t().weeklyTip(WEEKLY_DROPS) : this.level.id === 91 ? t().riverTip : this.level.id === 81 ? t().ringTip : this.level.id === 71 ? t().darkTip : this.level.id === 61 ? t().sunTip : this.level.id === 51 ? t().windTip : this.level.id === 41 ? t().critterTip : this.level.id === 31 ? t().weedTip : this.level.id === 21 ? t().iceTip : t().rockTip, ts(21, '#ffffff', {
        fontStyle: 'bold', backgroundColor: '#6b737b', padding: { x: 16, y: 8 },
        align: 'center', wordWrap: { width: this.scale.width - 70 }   // long tips wrap instead of running off screen
      })).setOrigin(0.5).setDepth(25);
      this.tweens.add({ targets: tip, alpha: 0, delay: 4000, duration: 600, onComplete: () => tip.destroy() });
    }
  }

  private maybeHint() {
    if (this.finished || this.hintTween || this.time.now - this.lastAction < 7000) return;
    const pair = this.board.findPair();
    if (!pair) return;
    const targets = pair.map(i => this.tiles[i]).filter(Boolean) as Tile[];
    this.hintTween = this.tweens.add({ targets, scale: 1.12, duration: 260, yoyo: true, repeat: 3, ease: 'Sine.InOut',
      onComplete: () => { targets.forEach(t => t.active && t.setScale(1)); this.hintTween = undefined; this.lastAction = this.time.now - 3000; } });
  }

  private stopHint() {
    if (!this.hintTween) return;
    const targets = this.hintTween.targets as Tile[];
    this.hintTween.stop();
    targets.forEach(t => t.active && t.setScale(1));
    this.hintTween = undefined;
  }

  /** First game ever: a hand shows how to drag one seed onto another */
  private showTutorial() {
    if (this.finished) return;
    const pair = this.board.findPair();
    if (!pair) return;
    const a = this.cellPos(pair[0]);
    const b = this.cellPos(pair[1]);
    const w = this.scale.width;
    const hand = this.add.text(a.x + 18, a.y + 22, '👆', { fontSize: '54px' }).setOrigin(0.3, 0.1).setDepth(25);
    const bubble = this.add.text(w / 2, 238, t().tutorial, ts(22, '#ffffff', {
      fontStyle: 'bold', backgroundColor: '#e0762b', padding: { x: 16, y: 8 }, align: 'center', wordWrap: { width: w - 70 }
    })).setOrigin(0.5).setDepth(25);
    this.tweens.add({ targets: hand, x: b.x + 18, y: b.y + 22, duration: 1100, delay: 300, hold: 400, repeat: -1, repeatDelay: 300, ease: 'Sine.InOut' });
    this.tweens.add({ targets: bubble, scale: 1.05, duration: 600, yoyo: true, repeat: -1 });
    this.tutorial = [hand, bubble];
  }

  private endTutorial() {
    if (!this.tutorial) return;
    this.tutorial.forEach(o => o.destroy());
    this.tutorial = undefined;
    const d = load(); d.tutorialDone = true; save(d);
  }

  private cellPos(i: number) {
    const c = i % SIZE;
    const r = Math.floor(i / SIZE);
    return {
      x: this.originX + c * (CELL + GAP) + CELL / 2,
      y: this.originY + r * (CELL + GAP) + CELL / 2
    };
  }

  private cellAt(x: number, y: number): number {
    const c = Math.floor((x - this.originX + GAP / 2) / (CELL + GAP));
    const r = Math.floor((y - this.originY + GAP / 2) / (CELL + GAP));
    if (c < 0 || r < 0 || c >= SIZE || r >= SIZE) return -1;
    return this.board.index(c, r);
  }

  private makeTile(i: number) {
    this.tiles[i]?.destroy();
    const level = this.board.cells[i];
    if (level === null) { this.tiles[i] = null; return; }
    const { x, y } = this.cellPos(i);
    const c = this.add.container(x, y);
    if (this.board.dark.has(i)) {
      // hidden in the dark: a moonlit bud you can still move, but you can't tell what it is
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.25); g.fillCircle(0, 4, CELL * 0.42);
      g.fillStyle(0x4a4f7a, 1); g.fillCircle(0, 0, CELL * 0.42);
      g.lineStyle(3, 0x9aa3e0, 0.9); g.strokeCircle(0, 0, CELL * 0.42);
      c.add(g);
      c.add(this.add.text(0, 0, '❔', { fontSize: '40px' }).setOrigin(0.5));
    } else {
      c.add(makeBadge(this, level, CELL));
      c.add(this.add.text(0, -2, ITEMS[level], { fontSize: '52px' }).setOrigin(0.5));
    }
    c.setSize(CELL, CELL);
    c.setData('cell', i);
    this.tiles[i] = c;
    c.setScale(0);
    this.tweens.add({ targets: c, scale: 1, duration: 220, ease: 'Back.Out' });
    if (this.board.frozen.has(i)) {
      c.add(drawIce(this, CELL));
      c.setData('ice', true);
      return; // frozen: no dragging, no sway
    }
    c.setInteractive({ draggable: true, useHandCursor: true });
    this.input.setDraggable(c);
    // Gentle idle sway for grown plants
    if (level >= 2 && motionOK()) {
      this.tweens.add({ targets: c, angle: { from: -3, to: 3 }, duration: 1600 + level * 100, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: Math.random() * 800 });
    }
  }

  private spawnTile() {
    const i = this.board.spawn(0);
    if (i >= 0) this.makeTile(i);
  }

  private handleDrop(obj: Tile, x: number, y: number) {
    this.lastAction = this.time.now;
    const from = obj.getData('cell') as number;
    const to = this.cellAt(x, y);
    const before = this.snapshot();
    const result = this.finished || this.gusting || to < 0 ? 'invalid' : this.board.move(from, to);
    if (result !== 'invalid') { this.history.push(before); if (this.history.length > 10) this.history.shift(); }

    if (result === 'invalid') {
      const p = this.cellPos(from);
      if (to !== from && !this.finished) Sfx.bad();
      this.tweens.add({ targets: obj, x: p.x, y: p.y, scale: 1, duration: 150 });
      obj.setDepth(0);
      return;
    }

    obj.destroy();
    this.tiles[from] = null;
    this.makeTile(to);

    if (result === 'harvest') {
      this.streak++;
      bumpTrophyStat('harvests');
      this.score += 2000;
      this.makeTile(from);
      this.makeTile(to);
      this.burst(to, 5);
      this.floatText(to, t().harvested);
      Sfx.win();
      buzz(60);
    }
    if (result === 'merge') {
      const lvl = this.board.cells[to]!;
      this.streak++;
      recordCombo(this.streak);
      const combo = this.streak >= 3;
      const pts = 10 * (lvl + 1) * (lvl + 1) * (combo ? 2 : 1);
      this.score += pts;
      if (this.family) this.pScores[this.turn % this.family] += pts;
      Sfx.merge(lvl);
      buzz(lvl >= 4 ? 40 : 15);
      this.endTutorial();
      this.toast(recordMerge(lvl));
      this.burst(to, lvl);
      this.floatText(to, combo ? `+${pts}  ${t().comboX2}` : `+${pts}`);
      this.board.thawAround(to).forEach(n => this.thaw(n));
      this.board.lightAround(to).forEach(n => this.light(n));
      this.fairyEcho(to);
      this.board.pullWeedsAround(to).forEach(n => this.pullWeed(n));
      this.questDone(track('merge'));
      if (lvl === 3) this.questDone(track('grow3'));
      if (lvl >= 4) this.questDone(track('grow4'));
      if (this.streak === 3) this.questDone(track('combo'));
      // Merge-5 bonus: every 5 merges in a row earns a Magic Water drop (not in Daily/Family)
      if (this.streak % 5 === 0 && !this.daily && !this.weekly && !this.family) {
        addDrops(1);
        this.banner(t().streakReward);
      }
    } else if (result === 'move') {
      this.streak = 0;
      Sfx.drop();
    }

    if (!this.kidMode) this.movesLeft--;
    // Weeds spread every few moves
    this.movesMade++;
    if (this.board.weeds.size && this.movesMade % (this.level.weedEvery ?? 4) === 0) {
      this.board.spreadWeeds().forEach(n => this.drawWeed(n, true));
    }
    if (this.board.critters.size) this.time.delayedCall(260, () => this.stepCritters());
    if (this.family) this.turn++;
    this.spawnTile();
    // Zen Garden gets busier over time: extra seeds become more likely
    const extra = this.zen ? Math.min(0.85, 0.35 + this.movesMade / 200) : 0.5;
    if ((result === 'merge' || result === 'harvest') && this.rng() < extra) this.spawnTile();
    // River (World 10): plants in the river drift downstream after every move
    if (this.board.river.length) this.flowRiver();
    // Sun (World 7): every few moves plants on sunny patches grow a stage
    const sunEvery = this.level.sunEvery;
    if (sunEvery && this.movesMade % sunEvery === 0) this.sunshine();
    // Wind (World 6): every few moves a gust slides all plants one way
    const every = this.level.windEvery;
    if (every && this.movesMade % every === 0) this.gust(windDir(this.level, this.movesMade / every - 1));
    this.updateHud();
    this.checkEnd();
  }

  private burst(i: number, lvl: number) {
    const { x, y } = this.cellPos(i);
    const fx = ['✨', '🌸', '🍃', '⭐', '🐝', '🍎'][lvl] ?? '✨';
    const n = 6 + lvl * 2;
    for (let k = 0; k < n; k++) {
      const s = this.add.text(x, y, k % 2 ? '✨' : fx, { fontSize: '22px' }).setOrigin(0.5).setDepth(15);
      const a = (Math.PI * 2 * k) / n;
      this.tweens.add({
        targets: s, x: x + Math.cos(a) * 80, y: y + Math.sin(a) * 80,
        alpha: 0, scale: 1.4, duration: 550, ease: 'Cubic.Out', onComplete: () => s.destroy()
      });
    }
    if (lvl >= 4 && motionOK()) this.cameras.main.shake(150, 0.004);
  }

  private floatText(i: number, msg: string) {
    const { x, y } = this.cellPos(i);
    const t = this.add.text(x, y - 30, msg, {
      fontFamily: FONT, fontSize: '26px', color: '#ffe066', fontStyle: 'bold', stroke: '#5a3b22', strokeThickness: 5
    }).setOrigin(0.5).setDepth(16);
    this.tweens.add({ targets: t, y: y - 90, alpha: 0, duration: 800, onComplete: () => t.destroy() });
  }

  private updateHud() {
    const s = t();
    if (this.family) {
      const p = this.turn % this.family;
      this.goalText.setText(`${HEARTS[p]} ${s.turn(s.player(p + 1))}`).setColor(P_COLORS[p]);
      const scores = this.pScores.map((v, i) => `${HEARTS[i]} ${v}`).join('    ');
      this.hud.setText(`${scores}\n${s.turnsLeft(this.movesLeft)}`).setAlign('center').setFontSize(22);
      return;
    }
    const have = Math.min(this.board.count(this.level.goalLevel), this.level.goalCount);
    if (this.zen) this.goalText.setText(s.zenBest(Math.max(load().zenBest ?? 0, this.score)));
    else this.goalText.setText(s.goal(ITEMS[this.level.goalLevel], s.items[this.level.goalLevel], have, this.level.goalCount));
    if (this.waterBtn) {
      const n = drops();
      this.waterBtn.setText(`💧 ${n}`).setAlpha(n > 0 ? 1 : 0.45)
        .setBackgroundColor(this.waterArmed ? '#e0762b' : '#2f8fd6');
    }
    if (this.undoBtn) {
      const n = this.undosLeft === Infinity ? '∞' : String(this.undosLeft);
      this.undoBtn.setText(`↶ ${n}`).setAlpha(this.history.length && this.undosLeft > 0 ? 1 : 0.45);
    }
    if (this.windText && this.level.windEvery) {
      const every = this.level.windEvery;
      const left = every - (this.movesMade % every);
      this.windText.setText(s.windIn(ARROWS[windDir(this.level, Math.floor(this.movesMade / every))], left));
      this.windText.setColor(left === 1 ? '#ffe066' : '#ffffff');
    }
    if (this.sunText && this.level.sunEvery) {
      const left = this.level.sunEvery - (this.movesMade % this.level.sunEvery);
      this.sunText.setText(s.sunIn(left));
      this.sunText.setColor(left === 1 ? '#ffe066' : '#ffffff');
    }
    const moves = s.moves(this.kidMode || this.zen ? '∞' : String(this.movesLeft));
    this.hud.setText(`${moves}      ${s.score(this.score)}`);
    if (!this.kidMode && !this.zen && this.movesLeft <= 5) this.hud.setColor('#c0392b');
  }

  private checkEnd() {
    if (this.zen) {
      if (this.board.isStuck()) this.finishZen();
      return;
    }
    if (this.family) {
      if (this.movesLeft <= 0 || this.board.isStuck()) this.finishFamily();
      return;
    }
    const won = this.board.count(this.level.goalLevel) >= this.level.goalCount;
    if (won) return this.finish(true);
    if ((!this.kidMode && this.movesLeft <= 0) || this.board.isStuck()) this.finish(false);
  }

  private finish(won: boolean) {
    this.finished = true;
    const s = t();
    const w = this.scale.width;
    const h = this.scale.height;
    let stars = 0;
    let newBest = false;
    if (won) {
      const used = this.level.moves - this.movesLeft;
      stars = this.kidMode ? 3 : used <= this.level.moves * 0.5 ? 3 : used <= this.level.moves * 0.75 ? 2 : 1;
      if (this.daily || this.weekly || this.custom) {
        this.score += this.movesLeft * 10; // bonus for moves left over
      } else {
        const data = load();
        data.stars[this.level.id] = Math.max(data.stars[this.level.id] ?? 0, stars);
        data.unlocked = Math.max(data.unlocked, Math.min(this.level.id + 1, LEVELS.length));
        save(data);
      }
      Sfx.win();
      this.questDone(track('win'));
      if (stars === 3 && !this.kidMode) this.questDone(track('stars3'));
      if (this.daily) this.questDone(track('daily'));
    } else {
      Sfx.lose();
    }
    if (this.daily) { newBest = recordDaily(this.score, won); this.toast(dailyAlbum(won)); }
    const ribbon = this.weekly && recordWeekly(won);
    this.time.delayedCall(900, () => { trophyToast(this, checkTrophies()); this.toast(checkVisitors()); });

    // Chapter ending story (levels 10, 20, 30), then the result card
    const story = won && !this.daily && !this.weekly && !this.custom ? beatFor('after', this.level.id) : undefined;
    this.time.delayedCall(450, () => this.withStory(story, () => {
      this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.45).setDepth(20).setInteractive();
      const card = this.add.graphics().setDepth(21);
      card.fillStyle(0xfff7d6, 1); card.fillRoundedRect(w / 2 - 220, h / 2 - 200, 440, 400, 30);
      card.lineStyle(6, 0xe0a526, 1); card.strokeRoundedRect(w / 2 - 220, h / 2 - 200, 440, 400, 30);
      this.add.text(w / 2, h / 2 - 150, won ? s.won : s.lost, ts(32, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(22);
      const scoreLine = this.daily ? `${s.score(this.score)}   ·   ${s.best(dailyStatus().best)}` : s.score(this.score);
      this.add.text(w / 2, h / 2 - 102, scoreLine, ts(22, '#5a3b22')).setOrigin(0.5).setDepth(22);
      if (ribbon) {
        this.add.text(w / 2, h / 2 - 70, s.weeklyRibbon(WEEKLY_DROPS), ts(20, '#c97a00', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(22);
      }
      if (newBest && this.score > 0) {
        this.add.text(w / 2, h / 2 - 70, s.newBest, ts(20, '#c97a00', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(22);
      }

      if (won) {
        for (let k = 0; k < 3; k++) {
          const st = this.add.text(w / 2 + (k - 1) * 70, h / 2 - 15, '⭐', { fontSize: '50px' })
            .setOrigin(0.5).setDepth(22).setAlpha(k < stars ? 1 : 0.2).setScale(0);
          this.tweens.add({ targets: st, scale: 1, delay: 200 + k * 200, duration: 300, ease: 'Back.Out' });
        }
      } else {
        this.add.text(w / 2, h / 2 - 15, s.tryAgain, ts(32, '#5a3b22')).setOrigin(0.5).setDepth(22);
      }

      const challenge = this.daily || this.weekly;
      const next = !challenge && !this.custom && won && this.level.id < LEVELS.length;
      const retry = !won || challenge || !!this.custom;
      const label = next ? s.next : retry ? s.retry : s.menuBtn;
      // Daily Challenge: the main button shares the room with a Share button
      const bx = challenge ? w / 2 - 92 : w / 2;
      const b1 = button(this, bx, h / 2 + 70, label, () => {
        if (next) this.scene.start('Game', { levelId: this.level.id + 1 });
        else if (retry) this.scene.restart({ levelId: this.level.id, daily: this.daily, weekly: this.weekly, custom: this.custom ?? undefined });
        else this.scene.start('Menu');
      }, challenge ? 170 : 280, 0xe0762b);
      b1.container.setDepth(22);
      if (this.daily) {
        const ds = dailyStatus();
        const text = dailyText({ date: todayKey(), won, stars, score: this.score, streak: ds.streak, best: ds.best, lang: lang() });
        this.shareButton(w / 2 + 92, h / 2 + 70, text);
      }
      if (this.weekly) {
        const ws = weeklyStatus();
        this.shareButton(w / 2 + 92, h / 2 + 70, weeklyText({ week: weekKey(), won, stars, score: this.score, ribbons: ws.ribbons, lang: lang() }));
      }
      const b2 = button(this, w / 2, h / 2 + 145, this.custom ? s.editorTitle : s.menuBtn, () => this.custom ? this.scene.start('Editor', { custom: this.custom }) : this.scene.start('Menu'), 280);
      b2.container.setDepth(22);
    }));
  }

  /** Show "A Ladybug visited your garden!" banners, one after another */
  private toast(visitors: Visitor[]) {
    this.toastQueue.push(...visitors);
    if (this.toasting || this.toastQueue.length === 0) return;
    this.toasting = true;
    const v = this.toastQueue.shift()!;
    const w = this.scale.width;
    const c = this.add.container(w / 2, -60).setDepth(40);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2); g.fillRoundedRect(-230, -30, 460, 66, 33);
    g.fillStyle(0xfff3c4, 1); g.fillRoundedRect(-230, -34, 460, 66, 33);
    g.lineStyle(4, 0xe0a526, 1); g.strokeRoundedRect(-230, -34, 460, 66, 33);
    const txt = this.add.text(0, -1, t().visited(v.emoji, v.name[lang()]), ts(22, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5);
    c.add([g, txt]);
    Sfx.win();
    this.tweens.add({
      targets: c, y: 250, duration: 450, ease: 'Back.Out', hold: 1800, yoyo: true,
      onComplete: () => { c.destroy(); this.toasting = false; this.toast([]); }
    });
  }

  private finishFamily() {
    this.finished = true;
    this.time.delayedCall(900, () => { trophyToast(this, checkTrophies()); this.toast(checkVisitors()); });
    const s = t();
    const w = this.scale.width;
    const h = this.scale.height;
    const best = Math.max(...this.pScores);
    const winners = this.pScores.map((v, i) => (v === best ? i : -1)).filter(i => i >= 0);
    Sfx.win();
    this.toast(updateStats(st => { st.familyGames++; }));

    this.time.delayedCall(450, () => {
      this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.45).setDepth(20).setInteractive();
      const card = this.add.graphics().setDepth(21);
      card.fillStyle(0xfff7d6, 1); card.fillRoundedRect(w / 2 - 220, h / 2 - 220, 440, 440, 30);
      card.lineStyle(6, 0xe0a526, 1); card.strokeRoundedRect(w / 2 - 220, h / 2 - 220, 440, 440, 30);
      const title = winners.length > 1 ? s.tie : s.winner(`${HEARTS[winners[0]]} ${s.player(winners[0] + 1)}`);
      this.add.text(w / 2, h / 2 - 170, title, ts(32, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(22);
      // Scoreboard, highest first
      const order = this.pScores.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
      order.forEach((o, k) => {
        const line = `${o.v === best ? '🏆' : '  '} ${HEARTS[o.i]} ${s.player(o.i + 1)}   ${o.v}`;
        this.add.text(w / 2, h / 2 - 110 + k * 40, line, ts(24, P_COLORS[o.i], { fontStyle: 'bold' })).setOrigin(0.5).setDepth(22);
      });
      const b1 = button(this, w / 2, h / 2 + 90, s.playAgain, () => this.scene.restart({ levelId: -1, family: this.family }), 280, 0xe0762b);
      b1.container.setDepth(22);
      const b2 = button(this, w / 2, h / 2 + 165, s.menuBtn, () => this.scene.start('Menu'), 280);
      b2.container.setDepth(22);
    });
  }

  /** Crack the ice on a plant: shards fly off and it becomes playable */
  /** A merge on a fairy ring makes the plant on its twin grow a stage (World 9) */
  private fairyEcho(at: number) {
    const twin = this.board.echo(at);
    if (twin < 0) return;
    const from = this.cellPos(at), to = this.cellPos(twin);
    const lvl = this.board.cells[twin]!;
    this.score += 5 * (lvl + 1) * (lvl + 1);
    this.toast(recordMerge(lvl));
    if (motionOK()) for (let k = 0; k < 6; k++) {
      const spark = this.add.text(from.x, from.y, '✨', { fontSize: '22px' }).setOrigin(0.5).setDepth(15);
      this.tweens.add({ targets: spark, x: to.x, y: to.y, delay: k * 40, duration: 380, ease: 'Sine.InOut', onComplete: () => spark.destroy() });
    }
    this.time.delayedCall(motionOK() ? 420 : 60, () => {
      this.makeTile(twin);
      this.burst(twin, this.board.cells[twin] ?? 0);
      this.floatText(twin, '🍄');
    });
  }

  /** Night overlays on every dark square (World 8) */
  private drawDark() {
    this.darkSprites.forEach(o => o.destroy());
    this.darkSprites.clear();
    this.board.dark.forEach(i => {
      const { x, y } = this.cellPos(i);
      const g = this.add.graphics().setDepth(-3);
      g.fillStyle(0x1d2148, 0.85); g.fillRoundedRect(x - CELL / 2 + 3, y - CELL / 2 + 3, CELL - 6, CELL - 8, 12);
      g.fillStyle(0xfff6c8, 0.8);
      [[-26, -24], [22, -28], [28, 18], [-20, 24], [4, -6]].forEach(([dx, dy], k) => g.fillCircle(x + dx, y + dy, k === 4 ? 1.5 : 2));
      this.darkSprites.set(i, g);
    });
  }

  /** Fireflies light a dark square: the overlay fades and the plant on it shows */
  private light(i: number) {
    const o = this.darkSprites.get(i) as Phaser.GameObjects.Graphics | undefined;
    this.darkSprites.delete(i);
    if (o) this.tweens.add({ targets: o, alpha: 0, duration: 400, onComplete: () => o.destroy() });
    const { x, y } = this.cellPos(i);
    if (motionOK()) for (let k = 0; k < 5; k++) {
      const f = this.add.circle(x + Phaser.Math.Between(-30, 30), y + Phaser.Math.Between(-30, 30), 4, 0xfff27a, 1).setDepth(15);
      this.tweens.add({ targets: f, y: f.y - Phaser.Math.Between(30, 70), alpha: 0, duration: 700 + k * 80, ease: 'Sine.Out', onComplete: () => f.destroy() });
    }
    this.time.delayedCall(150, () => this.makeTile(i));
  }

  private thaw(i: number) {
    const { x, y } = this.cellPos(i);
    for (let k = 0; k < 8; k++) {
      const shard = this.add.rectangle(x, y, 10, 6, 0xdff4ff, 0.95).setDepth(15).setAngle(Phaser.Math.Between(0, 180));
      const a = (Math.PI * 2 * k) / 8;
      this.tweens.add({ targets: shard, x: x + Math.cos(a) * 70, y: y + Math.sin(a) * 70 + 20, alpha: 0, angle: '+=180',
        duration: 500, ease: 'Cubic.Out', onComplete: () => shard.destroy() });
    }
    Sfx.crack();
    this.time.delayedCall(120, () => this.makeTile(i));
  }

  /** A gust of wind: plants slide (and bump-merge) on the board at once; the tiles glide after */
  private gust(dir: Wind) {
    const { slides, merges } = this.board.blow(dir);
    Sfx.whoosh();
    this.sweep(dir);
    this.animateSlides(slides, merges, '🌬️');
  }

  /** The river flows (World 10): plants in it drift one square downstream; bumping twins merge */
  private flowRiver() {
    const { slides, merges } = this.board.flow();
    this.animateSlides(slides, merges, '🌊');
  }

  /** Glide tiles to their new squares (wind and river share this), then remake them and score merges */
  private animateSlides(slides: [number, number][], merges: number[], icon: string) {
    if (!slides.length) return;
    this.gusting = true;
    this.stopHint();
    const moving: Tile[] = [];
    for (const [from, to] of slides) {
      const tile = this.tiles[from];
      this.tiles[from] = null;
      if (!tile) continue;
      tile.disableInteractive();
      moving.push(tile);
      const p = this.cellPos(to);
      this.tweens.add({ targets: tile, x: p.x, y: p.y, duration: 200, ease: 'Quad.Out' });
    }
    for (const at of merges) {
      const lvl = this.board.cells[at]!;
      const pts = 10 * (lvl + 1) * (lvl + 1);
      this.score += pts;
      this.toast(recordMerge(lvl));
    }
    this.time.delayedCall(220, () => {
      moving.forEach(m => m.destroy());
      for (const to of new Set(slides.map(sl => sl[1]))) this.makeTile(to);
      merges.forEach(at => { this.burst(at, this.board.cells[at] ?? 0); this.floatText(at, `${icon} +${10 * ((this.board.cells[at] ?? 0) + 1) ** 2}`); });
      if (merges.length) Sfx.merge(this.board.cells[merges[0]] ?? 0);
      this.gusting = false;
    });
  }

  /** The sun shines: plants on sunny patches grow a stage at once; the tiles pop after */
  private sunshine() {
    const grew = this.board.shine();
    this.sunRays();
    if (!grew.length) return;
    Sfx.merge(this.board.cells[grew[0]] ?? 0);
    for (const at of grew) {
      const lvl = this.board.cells[at]!;
      this.score += 5 * (lvl + 1) * (lvl + 1);
      this.toast(recordMerge(lvl));
    }
    this.time.delayedCall(180, () => grew.forEach(at => {
      this.makeTile(at);
      this.burst(at, this.board.cells[at] ?? 0);
      this.floatText(at, '☀️');
    }));
  }

  /** A warm flash over the board when the sun shines */
  private sunRays() {
    const top = this.cellPos(0).y - CELL / 2, bottom = this.cellPos(SIZE * SIZE - 1).y + CELL / 2;
    const w = this.scale.width;
    const glow = this.add.rectangle(w / 2, (top + bottom) / 2, w - 20, bottom - top + 20, 0xffe066, 0).setDepth(13);
    this.tweens.add({ targets: glow, fillAlpha: motionOK() ? 0.35 : 0.15, yoyo: true, duration: 260, onComplete: () => glow.destroy() });
    if (!motionOK()) return;
    const sun = this.add.text(w / 2, top - 10, '☀️', { fontSize: '60px' }).setOrigin(0.5).setDepth(14).setScale(0.3);
    this.tweens.add({ targets: sun, scale: 1.2, angle: 90, alpha: { from: 1, to: 0 }, duration: 700, ease: 'Sine.Out', onComplete: () => sun.destroy() });
  }

  /** Leaves blowing across the board */
  private sweep(dir: Wind) {
    if (!motionOK()) return;
    const w = this.scale.width;
    const top = this.cellPos(0).y, bottom = this.cellPos(SIZE * SIZE - 1).y;
    const horiz = dir === 'r' || dir === 'l';
    const sign = dir === 'r' || dir === 'd' ? 1 : -1;
    for (let k = 0; k < 7; k++) {
      const along = horiz ? top + ((bottom - top) * k) / 6 : 30 + ((w - 60) * k) / 6;
      const start = horiz ? (sign > 0 ? -30 : w + 30) : (sign > 0 ? top - 80 : bottom + 80);
      const end = horiz ? (sign > 0 ? w + 30 : -30) : (sign > 0 ? bottom + 80 : top - 80);
      const leaf = this.add.text(horiz ? start : along, horiz ? along : start, k % 2 ? '🍃' : '💨', { fontSize: '30px' })
        .setOrigin(0.5).setDepth(14).setAlpha(0.9);
      this.tweens.add({ targets: leaf, [horiz ? 'x' : 'y']: end, angle: 360 * sign, delay: k * 25, duration: 420, ease: 'Sine.In', onComplete: () => leaf.destroy() });
    }
  }

  private snapshot(): Snapshot {
    return { cells: [...this.board.cells], frozen: [...this.board.frozen], dark: [...this.board.dark], weeds: [...this.board.weeds], critters: [...this.board.critters], movesMade: this.movesMade, score: this.score, movesLeft: this.movesLeft };
  }

  /** Take back the last move: restores the board, score and moves */
  private undo() {
    if (this.finished || this.undosLeft <= 0 || this.history.length === 0) { Sfx.bad(); return; }
    const snap = this.history.pop()!;
    this.undosLeft--;
    this.stopHint();
    this.board.cells = [...snap.cells];
    this.board.frozen = new Set(snap.frozen);
    this.board.weeds = new Set(snap.weeds);
    this.board.dark = new Set(snap.dark ?? []);
    this.drawDark();
    this.movesMade = snap.movesMade;
    this.weedSprites.forEach(w => w.destroy());
    this.weedSprites.clear();
    this.board.weeds.forEach(i => this.drawWeed(i, false));
    this.board.critters = new Set(snap.critters ?? []);
    this.critterSprites.forEach(c => c.destroy());
    this.critterSprites.clear();
    this.board.critters.forEach(i => this.drawCritter(i));
    this.score = snap.score;
    this.movesLeft = snap.movesLeft;
    for (let i = 0; i < this.tiles.length; i++) this.makeTile(i);
    Sfx.drop();
    this.lastAction = this.time.now;
    this.updateHud();
  }

  private toggleWater() {
    if (this.finished) return;
    if (!this.waterArmed && drops() <= 0) { Sfx.bad(); this.banner(t().noWater); return; }
    this.waterArmed = !this.waterArmed;
    Sfx.pick();
    if (this.waterArmed) this.banner(t().waterHint);
    this.updateHud();
  }

  /** Magic Water: grow the tapped plant one size, without using a move */
  private useWater(obj: Tile, i: number) {
    const p = this.cellPos(i);
    obj.setPosition(p.x, p.y).setScale(1).setDepth(0);
    this.history.push(this.snapshot());
    if (!this.board.grow(i)) { this.history.pop(); Sfx.bad(); return; }
    addDrops(-1);
    this.waterArmed = false;
    const lvl = this.board.cells[i]!;
    this.makeTile(i);
    this.score += 10 * (lvl + 1) * (lvl + 1);
    Sfx.merge(lvl);
    buzz(20);
    // water splash
    for (let k = 0; k < 10; k++) {
      const d = this.add.text(p.x, p.y - 30, '💧', { fontSize: '18px' }).setOrigin(0.5).setDepth(15);
      this.tweens.add({ targets: d, x: p.x + Phaser.Math.Between(-60, 60), y: p.y + Phaser.Math.Between(-10, 50), alpha: 0,
        duration: 600, ease: 'Quad.Out', onComplete: () => d.destroy() });
    }
    this.toast(recordMerge(lvl));
    this.board.thawAround(i).forEach(n => this.thaw(n));
    this.board.lightAround(i).forEach(n => this.light(n));
    this.fairyEcho(i);
    this.board.pullWeedsAround(i).forEach(n => this.pullWeed(n));
    if (lvl === 3) this.questDone(track('grow3'));
    if (lvl >= 4) this.questDone(track('grow4'));
    this.lastAction = this.time.now;
    this.updateHud();
    this.checkEnd();
  }

  /** Short message under the top panel */
  private banner(msg: string) {
    const b = this.add.text(this.scale.width / 2, 238, msg, ts(20, '#ffffff', {
      fontStyle: 'bold', backgroundColor: '#2f8fd6', padding: { x: 14, y: 6 },
      align: 'center', wordWrap: { width: this.scale.width - 70 }
    })).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: b, alpha: 0, delay: 1800, duration: 400, onComplete: () => b.destroy() });
  }

  private questDone(qs: Quest[]) {
    for (const q of qs) this.banner(t().questDone(lang() === 'ar' ? q.ar : q.en));
  }

  /** Show a story beat once (if there is an unseen one), then continue */
  private withStory(beat: Beat | undefined, next: () => void) {
    if (!beat || seen(beat.id)) { next(); return; }
    markSeen(beat.id);
    showStory(this, beat, next);
  }

  private drawWeed(i: number, grow: boolean) {
    this.weedSprites.get(i)?.destroy();
    const { x, y } = this.cellPos(i);
    const w = this.add.text(x, y + 4, '🌿', { fontSize: '58px' }).setOrigin(0.5).setDepth(-2);
    this.weedSprites.set(i, w);
    if (grow) {
      w.setScale(0);
      this.tweens.add({ targets: w, scale: 1, duration: 400, ease: 'Back.Out' });
    }
    if (motionOK()) this.tweens.add({ targets: w, angle: { from: -6, to: 6 }, duration: 1300 + (i % 5) * 150, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** A merge next to a weed pulls it out: it hops up and fades */
  private pullWeed(i: number) {
    const w = this.weedSprites.get(i);
    this.weedSprites.delete(i);
    if (!w) return;
    this.tweens.killTweensOf(w);
    w.setDepth(15);
    this.tweens.add({ targets: w, y: w.y - 70, angle: 40, alpha: 0, duration: 550, ease: 'Quad.Out', onComplete: () => w.destroy() });
    Sfx.pick();
  }

  /** Zen Garden is over when the board is full and nothing can merge */
  private finishZen() {
    this.finished = true;
    this.time.delayedCall(900, () => { trophyToast(this, checkTrophies()); this.toast(checkVisitors()); });
    const s = t();
    const w = this.scale.width, h = this.scale.height;
    const d = load();
    const best = d.zenBest ?? 0;
    const isBest = this.score > best;
    if (isBest) { d.zenBest = this.score; save(d); }
    Sfx.lose();
    this.time.delayedCall(450, () => {
      this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.45).setDepth(20).setInteractive();
      const card = this.add.graphics().setDepth(21);
      card.fillStyle(0xfff7d6, 1); card.fillRoundedRect(w / 2 - 220, h / 2 - 200, 440, 400, 30);
      card.lineStyle(6, 0x2f9a6a, 1); card.strokeRoundedRect(w / 2 - 220, h / 2 - 200, 440, 400, 30);
      this.add.text(w / 2, h / 2 - 150, s.zenOver, ts(30, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(22);
      this.add.text(w / 2, h / 2 - 90, s.score(this.score), ts(34, '#5a3b22', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(22);
      this.add.text(w / 2, h / 2 - 40, isBest ? s.newBest : s.zenBest(best), ts(22, isBest ? '#c97a00' : '#5a3b22', { fontStyle: 'bold' }))
        .setOrigin(0.5).setDepth(22);
      const b1 = button(this, w / 2 - 92, h / 2 + 60, s.playAgain, () => this.scene.restart({ levelId: -3, zen: true }), 170, 0xe0762b);
      const top = Math.max(0, ...this.board.cells.filter((c): c is number => c !== null));
      this.shareButton(w / 2 + 92, h / 2 + 60, zenText({ score: this.score, best: Math.max(best, this.score), topPlant: top, lang: lang() }));
      b1.container.setDepth(22);
      const b2 = button(this, w / 2, h / 2 + 135, s.menuBtn, () => this.scene.start('Menu'), 280);
      b2.container.setDepth(22);
    });
  }

  private drawCritter(i: number) {
    this.critterSprites.get(i)?.destroy();
    const { x, y } = this.cellPos(i);
    const c = this.add.text(x, y, '🐹', { fontSize: '54px' }).setOrigin(0.5, 0.55).setDepth(5);
    this.critterSprites.set(i, c);
  }

  /** After each move every hamster hops to a free neighbour; boxed-in hamsters leave a sprout */
  private stepCritters() {
    if (this.finished) return;
    const { steps, trapped } = this.board.moveCritters();
    const moved = new Map<number, Phaser.GameObjects.Text>();
    for (const [from, to] of steps) {
      const c = this.critterSprites.get(from);
      this.critterSprites.delete(from);
      if (!c) continue;
      const p = this.cellPos(to);
      c.setFlipX(p.x < c.x);
      this.tweens.add({ targets: c, x: p.x, duration: 260, ease: 'Sine.InOut' });
      this.tweens.add({ targets: c, y: p.y - 24, duration: 130, yoyo: true, ease: 'Quad.Out', onComplete: () => c.setY(p.y) });
      moved.set(to, c);
    }
    for (const h of trapped) {
      const c = this.critterSprites.get(h);
      this.critterSprites.delete(h);
      if (c) this.tweens.add({ targets: c, scale: 0, angle: 360, duration: 400, onComplete: () => c.destroy() });
      this.time.delayedCall(300, () => this.makeTile(h));
      this.score += 100;
      this.floatText(h, t().trappedMsg);
      bumpTrophyStat('trapped');
      this.toast(checkVisitors());
      Sfx.merge(1);
    }
    moved.forEach((c, i) => this.critterSprites.set(i, c));
    this.updateHud();
    if (trapped.length) this.checkEnd();
  }

  /** 📤 Share button on result cards: share sheet on phones, otherwise copies the message */
  private shareButton(x: number, y: number, text: string) {
    const s = t();
    const b = button(this, x, y, s.share, async () => {
      const r = await shareText(text);
      if (r === 'failed') return;
      bumpTrophyStat('shared');
      this.toast(checkVisitors());
      b.text.setText(r === 'shared' ? s.shared : s.copied);
      this.time.delayedCall(2000, () => b.text.active && b.text.setText(s.share));
    }, 170, 0x2f8fd6);
    b.container.setDepth(22);
  }
}
