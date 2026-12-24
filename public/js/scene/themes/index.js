// Theme list, in menu order. Each entry is the whole theme (id, name, palette, …).
import munte from './munte.js';
import halloween from './halloween.js';
import craciun from './craciun.js';

export const THEMES = [munte, halloween, craciun];

export function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
