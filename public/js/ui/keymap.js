const ROMANIAN = { Ă: 'A', Â: 'A', Î: 'I', Ș: 'S', Ş: 'S', Ț: 'T', Ţ: 'T' };
const FIELDS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/* Returns the base letter A–Z for a keydown event, or null when the game must ignore it. */
export function letterFromKey(event) {
  if (event.repeat || event.isComposing || event.metaKey) return null;
  if (FIELDS.has(event.target?.tagName) || event.target?.isContentEditable) return null;
  const typed = String(event.key).normalize('NFC').toUpperCase();
  const base = ROMANIAN[typed];
  // AltGr reports Ctrl and Alt on Windows, and Romanian layouts need it for ă â î ș ț.
  const altGr = Boolean(base) && event.getModifierState?.('AltGraph');
  if ((event.ctrlKey || event.altKey) && !altGr) return null;
  if (base) return base;
  return /^[A-Z]$/.test(typed) ? typed : null;
}
