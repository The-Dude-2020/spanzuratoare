const BASE = { Ă: 'A', Â: 'A', Î: 'I', Ș: 'S', Ț: 'T' };
const COMMA_BELOW = { ş: 'ș', Ş: 'Ș', ţ: 'ț', Ţ: 'Ț' };

// Explicit classes, no `i` flag: case folding would let ſ and the Kelvin sign through.
const SECRET = /^[a-zA-ZăâîșțĂÂÎȘȚ]+(?:[ -][a-zA-ZăâîșțĂÂÎȘȚ]+)*$/;

export const SECRET_MIN = 2;
export const SECRET_MAX = 24;

export const baseLetter = (char) => BASE[char] ?? char;

export const isFixed = (char) => char === ' ' || char === '-';

export function parseGuess(value) {
  // Test before upper-casing: 'ß' and 'ﬁ' become two ASCII letters.
  return typeof value === 'string' && /^[a-zA-Z]$/.test(value) ? value.toUpperCase() : null;
}

export function parseSecret(value) {
  if (typeof value !== 'string' || value.length > SECRET_MAX * 4) return null;
  const text = value.normalize('NFC').replace(/[şŞţŢ]/g, (c) => COMMA_BELOW[c]).trim();
  if (!SECRET.test(text) || text.length < SECRET_MIN || text.length > SECRET_MAX) return null;
  const secret = text.toUpperCase();
  const letters = new Set([...secret].filter((c) => !isFixed(c)).map(baseLetter));
  return letters.size >= 2 ? secret : null;
}
