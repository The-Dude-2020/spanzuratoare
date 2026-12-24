// Theme list, in menu order. Each entry is the whole theme (id, name, palette, …).
import munte from './munte.js';
import halloween from './halloween.js';
import craciun from './craciun.js';
import paste from './paste.js';

export const THEMES = [munte, halloween, craciun, paste];

export function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
