// Move your progress between devices with a code (no account, nothing sent to a server).
// Format: "BLOOM1." + base64url(JSON) + "." + checksum
import { load, save, SaveData } from './save';

const PREFIX = 'BLOOM1.';

function b64urlEncode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(code: string): string {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((code.length + 3) % 4);
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

/** Small checksum so a mistyped or cut-off code is rejected */
function check(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function exportCode(d: SaveData = load()): string {
  const body = b64urlEncode(JSON.stringify(d));
  return `${PREFIX}${body}.${check(body)}`;
}

/** Read a code; returns the save data, or null if the code is not valid */
export function readCode(code: string): SaveData | null {
  const c = code.replace(/\s+/g, '');
  if (!c.startsWith(PREFIX)) return null;
  const [body, sum] = c.slice(PREFIX.length).split('.');
  if (!body || !sum || check(body) !== sum) return null;
  try {
    const d = JSON.parse(b64urlDecode(body));
    if (typeof d !== 'object' || d === null || typeof d.unlocked !== 'number' || typeof d.stars !== 'object') return null;
    return d as SaveData;
  } catch { return null; }
}

/** Replace this device's progress with the code's. Returns false if the code is invalid. */
export function importCode(code: string): boolean {
  const d = readCode(code);
  if (!d) return false;
  save(d);
  return true;
}
