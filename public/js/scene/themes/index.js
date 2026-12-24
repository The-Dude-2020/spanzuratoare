// Theme list, in menu order. Each entry is the whole theme (id, name, palette, …).
import munte from './munte.js';
import halloween from './halloween.js';
import anulChinezesc from './anul-chinezesc.js';

export const THEMES = [munte, halloween, anulChinezesc];

export function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
