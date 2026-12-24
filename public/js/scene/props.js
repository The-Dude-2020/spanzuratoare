// Scenery that more than one theme can use. Each drawing stands on (x, y).
import { poly, oval, rect, line, group } from './paper.js';

export function mountain(x, base, w, h, fill, snow) {
  const top = base - h;
  return poly([[x - w / 2, base], [x - w * 0.2, base - h * 0.58], [x - w * 0.12, base - h * 0.66], [x, top], [x + w * 0.16, base - h * 0.7], [x + w / 2, base]], fill, { amp: 2, c: 's3' })
    + poly([[x, top], [x + w * 0.16, base - h * 0.7], [x + w * 0.2, base - h * 0.62], [x + w * 0.1, base - h * 0.66], [x + w * 0.05, base - h * 0.55], [x - w * 0.03, base - h * 0.68], [x - w * 0.09, base - h * 0.57], [x - w * 0.12, base - h * 0.66]], snow, { amp: 1.5 });
}

export function pine(x, y, s, { dark = '#2f6b5e', light = '#3f8270', snow = '#fff' } = {}) {
  let out = rect(-6, -18, 12, 22, '#6b4a35');
  [[46, -14, 52], [37, -44, 48], [28, -72, 46]].forEach(([w, b, h], i) => {
    out += poly([[-w, b], [0, b - h], [w, b], [w * 0.45, b - 6], [0, b + 3], [-w * 0.5, b - 5]], i % 2 ? light : dark, { amp: 1.2, step: 8 });
  });
  if (snow) {
    out += poly([[-13, -97], [0, -118], [13, -97], [5, -101], [0, -94], [-6, -101]], snow)
      + poly([[-33, -48], [-24, -58], [-15, -49], [-22, -50]], snow) + poly([[17, -20], [28, -31], [40, -17], [28, -20]], snow);
  }
  return group(x, y, s, out);
}

export function house(x, y, s, wall, door) {
  let out = rect(28, -128, 18, 40, '#9a5a48');
  out += rect(-58, -76, 116, 76, wall) + poly([[-62, -70], [0, -124], [62, -70]], wall);
  out += line('M-56 -56H56M-56 -36H56M-56 -17H56', 'rgba(60,30,20,.22)', 2);
  out += poly([[-76, -66], [-2, -132], [2, -132], [76, -66], [66, -57], [0, -113], [-66, -57]], '#8d3f3a');
  out += poly([[-80, -70], [-2, -140], [6, -138], [80, -70], [72, -63], [62, -72], [50, -70], [36, -94], [20, -97], [0, -121], [-22, -100], [-36, -96], [-52, -72], [-64, -74], [-72, -64]], '#fff', { amp: 1.6 });
  out += rect(-13, -42, 26, 42, door) + oval(7, -20, 3, 3, '#f4c95d');
  [-44, 22].forEach((wx) => {
    out += rect(wx, -55, 23, 23, '#fff3d6') + rect(wx + 3, -52, 17, 17, '#ffc94f', { c: '' })
      + line(`M${wx + 11.5} -52v17M${wx + 3} -43.5h17`, '#8a5a3a', 2) + oval(wx + 11.5, -31, 15, 4, '#fff');
  });
  out += oval(0, -88, 10, 10, '#ffc94f') + line('M0 -97v18M-9 -88h18', '#8a5a3a', 2);
  out += poly([[25, -130], [49, -130], [47, -122], [28, -123]], '#fff');
  [[37, -135, 6], [42, -145, 8], [49, -158, 10], [52, -175, 12]].forEach(([a, b, r]) => {
    out += oval(a, b, r * 1.2, r, 'rgba(255,255,255,.85)');
  });
  return group(x, y, s, out + oval(-52, 1, 30, 8, '#fff') + oval(50, 2, 34, 9, '#fff'));
}

// Centred on (0, 0). Draw it as a sprite to let it drift.
export function cloud(fill = '#fff') {
  return poly([[-70, 14], [-66, -4], [-44, -8], [-34, -28], [-8, -32], [8, -20], [28, -30], [50, -18], [50, -4], [72, 0], [70, 16]], fill, { amp: 2.5, step: 7, c: 's2' });
}

export const CLOUD_BOX = [-80, -40, 160, 62];
