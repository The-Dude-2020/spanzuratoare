import { contrast, readableOn } from './color.js';

let latest = '';
let applied = [];

/* The theme file owns the colours. The page only guards the contrast of the text. */
export async function applyPalette(themeId) {
  latest = themeId;
  let module;
  try {
    module = await import(`../scene/themes/${themeId}.js`);
  } catch {
    return;
  }
  if (latest !== themeId) return;
  const palette = [module, ...Object.values(module)].find(value => value?.palette)?.palette;
  const { style } = document.documentElement;
  applied.forEach(name => style.removeProperty(name));
  applied = Object.entries(palette ?? {}).map(([key, value]) => {
    const name = key.startsWith('--') ? key : `--${key}`;
    style.setProperty(name, value);
    return name;
  });
  const read = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  style.setProperty('--accent-fill', readableOn(read('--accent'), '#ffffff'));
  applied.push('--accent-fill');
  const card = read('--card');
  const ink = read('--ink');
  if (/^#/.test(card) && /^#/.test(ink) && contrast(ink, card) < 4.5) {
    style.setProperty('--ink', readableOn(ink, card));
    applied.push('--ink');
  }
}
