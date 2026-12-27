// Music themes: one gentle tune per world, plus menu, Zen and a Ramadan/Eid tune (Hijaz scale).
// Pure data + selection, so it can be tested without audio.
import type { Season } from './season';

export type ThemeId = 'menu' | 'meadow' | 'rocky' | 'frozen' | 'orchard' | 'burrow' | 'windy' | 'golden' | 'moonlit' | 'woods' | 'river' | 'zen' | 'hijaz';

export interface Theme {
  melody: number[];        // note frequencies, played one every other step
  bass: number[];          // one every 4 steps
  stepMs: number;          // tempo
  wave: OscillatorType;    // melody voice
  pattern: number;         // melody walk: index = step * pattern
}

const C5 = 523, D5 = 587, E5 = 659, F5 = 698, G5 = 784, A5 = 880, B5 = 988, C6 = 1047;
const Eb5 = 622, Fs5 = 740, Bb4 = 466, A4 = 440;

export const THEMES: Record<ThemeId, Theme> = {
  // the original tune
  menu:    { melody: [C5, D5, E5, G5, A5, G5, E5, D5], bass: [131, 131, 165, 147], stepMs: 420, wave: 'sine', pattern: 3 },
  // bright and bouncy
  meadow:  { melody: [G5, A5, C6, A5, G5, E5, G5, D5], bass: [196, 165, 175, 147], stepMs: 380, wave: 'triangle', pattern: 1 },
  // steadier, lower
  rocky:   { melody: [E5, G5, A5, G5, E5, D5, C5, D5], bass: [110, 98, 131, 123], stepMs: 450, wave: 'sine', pattern: 2 },
  // sparkly, music-box
  frozen:  { melody: [B5, G5, E5, G5, C6, B5, G5, E5], bass: [165, 131, 147, 123], stepMs: 470, wave: 'sine', pattern: 5 },
  // folky, skipping
  orchard: { melody: [D5, F5, A5, F5, G5, E5, C5, E5], bass: [147, 175, 131, 165], stepMs: 360, wave: 'triangle', pattern: 3 },
  // playful, quick
  burrow:  { melody: [C5, E5, G5, E5, F5, A5, G5, E5], bass: [131, 175, 196, 165], stepMs: 330, wave: 'square', pattern: 1 },
  // airy, gliding up and down
  windy:   { melody: [D5, G5, B5, A5, Fs5, D5, E5, A5], bass: [147, 196, 123, 165], stepMs: 400, wave: 'sine', pattern: 3 },
  // warm and sunny, a gentle sway
  golden:  { melody: [C5, E5, G5, C6, B5, G5, A5, E5], bass: [131, 196, 175, 165], stepMs: 410, wave: 'triangle', pattern: 2 },
  // a quiet lullaby
  moonlit: { melody: [E5, G5, B5, G5, A5, E5, D5, E5], bass: [110, 131, 98, 123], stepMs: 560, wave: 'sine', pattern: 5 },
  // a playful woodland skip
  woods:   { melody: [G5, A5, B5, D5, E5, G5, Fs5, D5], bass: [98, 147, 123, 110], stepMs: 330, wave: 'triangle', pattern: 2 },
  // flowing like water
  river:   { melody: [D5, Fs5, A5, B5, A5, Fs5, E5, Fs5], bass: [147, 123, 110, 131], stepMs: 380, wave: 'sine', pattern: 3 },
  // slow and calm
  zen:     { melody: [E5, G5, A5, C6, A5, G5], bass: [110, 131, 98], stepMs: 640, wave: 'sine', pattern: 2 },
  // Hijaz scale on D (D Eb F# G A Bb C): the familiar sound of Arabic music, for Ramadan and Eid
  hijaz:   { melody: [D5, Eb5, Fs5, G5, A5, G5, Fs5, Eb5, D5, C5, Bb4, A4], bass: [147, 98, 110, 147], stepMs: 480, wave: 'triangle', pattern: 1 }
};

const WORLD_THEMES: ThemeId[] = ['meadow', 'rocky', 'frozen', 'orchard', 'burrow', 'windy', 'golden', 'moonlit', 'woods', 'river'];

/** Which tune to play: Ramadan/Eid override everything; otherwise by screen and world */
export function themeFor(opts: { levelId?: number; zen?: boolean; season?: Season }): ThemeId {
  if (opts.season === 'ramadan' || opts.season === 'eid') return 'hijaz';
  if (opts.zen) return 'zen';
  if (opts.levelId && opts.levelId > 0) return WORLD_THEMES[Math.min(WORLD_THEMES.length - 1, Math.floor((opts.levelId - 1) / 10))];
  return 'menu';
}
