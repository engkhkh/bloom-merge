// Player settings that other parts of the game read
import { load } from './save';

/** False when the player (or their device) asked for less motion */
export function motionOK(): boolean {
  if (load().reduceMotion) return false;
  try { return !matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return true; }
}

/** Colour-blind friendly markers: dots under each plant showing its level */
export const markersOn = () => !!load().markers;

export const vibrateOn = () => load().vibrate !== false;

/** Bigger text for small labels, tips and hints (cached: read once per screen change) */
let bigCache: { v: boolean; at: number } | null = null;
export function bigTextOn(): boolean {
  const now = Date.now();
  if (!bigCache || now - bigCache.at > 500) bigCache = { v: !!load().bigText, at: now };
  return bigCache.v;
}
export function resetSettingsCache() { bigCache = null; }
