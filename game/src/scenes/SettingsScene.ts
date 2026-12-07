import Phaser from 'phaser';
import { drawBackground, button, ts } from '../art';
import { t, isRTL, toggleLang } from '../i18n';
import { load, save, resetProgress, SaveData } from '../save';
import { exportCode, importCode } from '../transfer';
import { resetSettingsCache } from '../settings';
import { toggleMusic, toggleSound, buzz, Sfx } from '../audio';

type Key = 'sound' | 'music' | 'vibrate' | 'reduceMotion' | 'markers' | 'bigText';

export class SettingsScene extends Phaser.Scene {
  private confirmReset = false;
  private box?: HTMLTextAreaElement;

  constructor() { super('Settings'); }

  create() {
    const s = t();
    const w = this.scale.width;
    this.confirmReset = false;
    drawBackground(this);
    this.events.once('shutdown', () => this.closeBox());

    const back = this.add.text(isRTL() ? w - 24 : 24, 18, s.menu, ts(24, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 5 }))
      .setOrigin(isRTL() ? 1 : 0, 0).setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.scene.start('Menu'));
    this.add.text(w / 2, 80, s.settingsTitle, ts(46, '#ffffff', { fontStyle: 'bold', stroke: '#2f5d2a', strokeThickness: 9 })).setOrigin(0.5);

    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.92); panel.fillRoundedRect(24, 120, w - 48, 540, 26);

    // Each row: label, short help, and an ON/OFF switch
    const rows: { key: Key; label: string; help: string; on: (d: SaveData) => boolean; toggle: () => void }[] = [
      { key: 'sound', label: s.setSound, help: s.setSoundHelp, on: d => d.sound !== false, toggle: () => { toggleSound(); } },
      { key: 'music', label: s.setMusic, help: s.setMusicHelp, on: d => d.music !== false, toggle: () => { toggleMusic(); } },
      { key: 'vibrate', label: s.setVibrate, help: s.setVibrateHelp, on: d => d.vibrate !== false,
        toggle: () => { const d = load(); d.vibrate = d.vibrate === false; save(d); buzz(30); } },
      { key: 'reduceMotion', label: s.setMotion, help: s.setMotionHelp, on: d => !!d.reduceMotion,
        toggle: () => { const d = load(); d.reduceMotion = !d.reduceMotion; save(d); } },
      { key: 'markers', label: s.setMarkers, help: s.setMarkersHelp, on: d => !!d.markers,
        toggle: () => { const d = load(); d.markers = !d.markers; save(d); } },
      { key: 'bigText', label: s.setBigText, help: s.setBigTextHelp, on: d => !!d.bigText,
        toggle: () => { const d = load(); d.bigText = !d.bigText; save(d); resetSettingsCache(); this.scene.restart(); } }
    ];

    rows.forEach((r, i) => {
      const y = 140 + i * 86;
      const tx = isRTL() ? w - 48 : 48;
      const org = isRTL() ? 1 : 0;
      this.add.text(tx, y, r.label, ts(24, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(org, 0);
      this.add.text(tx, y + 36, r.help, ts(16, '#5f6f5b', { wordWrap: { width: w - 230 } })).setOrigin(org, 0);
      const sx = isRTL() ? 96 : w - 96;
      const sw = this.add.container(sx, y + 28);
      const draw = () => {
        sw.removeAll(true);
        const on = r.on(load());
        const g = this.add.graphics();
        g.fillStyle(on ? 0x4e8a46 : 0xb8c2b4, 1); g.fillRoundedRect(-38, -20, 76, 40, 20);
        g.fillStyle(0xffffff, 1); g.fillCircle(on ? 18 : -18, 0, 16);
        sw.add(g);
      };
      draw();
      sw.setSize(90, 50).setInteractive({ useHandCursor: true });
      sw.on('pointerup', () => { r.toggle(); Sfx.pick(); draw(); });
    });

    // Language
    button(this, w / 2 - 88, 700, `🌐 ${s.lang}`, () => { toggleLang(); this.scene.restart(); }, 164, 0x3f7fbf);
    button(this, w / 2 + 88, 700, s.transfer, () => this.openTransfer(), 164, 0x2f9a6a);

    // Reset progress: needs a second tap within 4 seconds
    const reset = button(this, w / 2, 780, s.resetProgress, () => {
      if (!this.confirmReset) {
        this.confirmReset = true;
        reset.text.setText(s.resetConfirm);
        Sfx.bad();
        this.time.delayedCall(4000, () => { if (this.scene.isActive()) { this.confirmReset = false; reset.text.setText(s.resetProgress); } });
        return;
      }
      resetProgress();
      this.scene.start('Menu', { fresh: true });
    }, 340, 0xc0392b);
    this.add.text(w / 2, 838, s.resetHelp, ts(16, '#ffffff', { stroke: '#2f5d2a', strokeThickness: 4 })).setOrigin(0.5);
  }

  /** Transfer panel: copy this device's code, or paste one from another device */
  private openTransfer() {
    const s = t();
    const w = this.scale.width, h = this.scale.height;
    const objs: Phaser.GameObjects.GameObject[] = [];
    const close = () => { objs.forEach(o => o.destroy()); this.closeBox(); };
    objs.push(this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.5).setDepth(40).setInteractive());
    const card = this.add.graphics().setDepth(41);
    card.fillStyle(0xfff7d6, 1); card.fillRoundedRect(30, 150, w - 60, 600, 28);
    card.lineStyle(6, 0x2f9a6a, 1); card.strokeRoundedRect(30, 150, w - 60, 600, 28);
    objs.push(card);
    objs.push(this.add.text(w / 2, 196, s.transferTitle, ts(30, '#2f5d2a', { fontStyle: 'bold' })).setOrigin(0.5).setDepth(42));
    objs.push(this.add.text(w / 2, 260, s.transferHelp, ts(17, '#5a3b22', { align: 'center', wordWrap: { width: w - 110 } })).setOrigin(0.5).setDepth(42));
    const msg = this.add.text(w / 2, 640, '', ts(18, '#2f5d2a', { fontStyle: 'bold', align: 'center', wordWrap: { width: w - 110 } })).setOrigin(0.5).setDepth(42);
    objs.push(msg);

    // A real text box so phones can paste with their own keyboard / long-press menu
    const canvas = this.game.canvas.getBoundingClientRect();
    const sc = canvas.width / w;
    const el = document.createElement('textarea');
    el.placeholder = 'BLOOM1.…';
    el.setAttribute('aria-label', s.transferTitle);
    Object.assign(el.style, {
      position: 'fixed', left: `${canvas.left + 60 * sc}px`, top: `${canvas.top + 330 * sc}px`,
      width: `${(w - 120) * sc}px`, height: `${130 * sc}px`, fontSize: '14px', fontFamily: 'monospace',
      border: '3px solid #2f9a6a', borderRadius: '14px', padding: '8px', zIndex: '10', boxSizing: 'border-box', resize: 'none'
    });
    document.body.appendChild(el);
    this.box = el;

    const copy = button(this, w / 2 - 92, 520, s.transferCopy, () => {
      const code = exportCode();
      el.value = code;
      el.select();
      const ok = () => msg.setText(s.transferCopied);
      try { navigator.clipboard.writeText(code).then(ok, () => msg.setText(s.transferSelect)); } catch { msg.setText(s.transferSelect); }
    }, 170, 0x3f7fbf);
    const load_ = button(this, w / 2 + 92, 520, s.transferLoad, () => {
      if (!el.value.trim()) { msg.setText(s.transferPasteFirst); return; }
      if (importCode(el.value)) { close(); this.scene.start('Menu', { fresh: true }); }
      else { msg.setText(s.transferBad); Sfx.bad(); }
    }, 170, 0xe0762b);
    const cancel = button(this, w / 2, 592, s.cancel, close, 200, 0x7d8f79);
    [copy, load_, cancel].forEach(b => { b.container.setDepth(42); objs.push(b.container); });
  }

  private closeBox() {
    this.box?.remove();
    this.box = undefined;
  }
}
