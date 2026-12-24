// Theme list, in menu order. Each entry is the whole theme (id, name, palette, …).
import munte from './munte.js';
import halloween from './halloween.js';

export const THEMES = [munte, halloween];

export function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
