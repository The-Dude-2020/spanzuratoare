const parse = color => {
  const hex = /^\s*#([0-9a-f]{3}|[0-9a-f]{6})\s*$/i.exec(color)?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex;
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
};

const luminance = rgb => rgb
  .map(v => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

export function contrast(a, b) {
  const [light, dark] = [luminance(parse(a)), luminance(parse(b))].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/* Darkens a background until light text on it reaches 4.5:1. Themes can bring any accent. */
export function readableOn(background, text) {
  let rgb = parse(background);
  if (!rgb) return background;
  let result = background;
  while (contrast(result, text) < 4.5 && rgb.some(v => v > 0)) {
    rgb = rgb.map(v => Math.floor(v * 0.93));
    result = `#${rgb.map(v => v.toString(16).padStart(2, '0')).join('')}`;
  }
  return result;
}
