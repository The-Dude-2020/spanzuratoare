import { poly, oval, rect, line, dot, group, ridge, sky, rnd, f } from '../paper.js';
import { cloud, CLOUD_BOX, pine } from '../props.js';

const SNOW = '#f4f8ff';
const SHADE = '#cddcf5';
const GOLD = '#ffcc4d';
const RED = '#d02f3c';
const BULBS = ['#ffd34d', '#ff5a5f', '#7fe0ff', '#ffa63d'];

function star(x, y, r, points, fill, o) {
  const pts = Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * 6.2832 - 1.5708;
    const d = i % 2 ? r * 0.5 : r;
    return [x + d * Math.cos(a), y + d * Math.sin(a)];
  });
  return poly(pts, fill, { amp: 0.3, ...o });
}

function gift(x, y, w, hh, paper, ribbon, tilt = 0) {
  const out = rect(-w / 2, -hh, w, hh, paper, { c: 's2' }) + rect(-w / 2 - 3, -hh - 7, w + 6, 10, paper)
    + rect(-4, -hh - 7, 8, hh + 7, ribbon, { c: '' })
    + poly([[0, -hh - 7], [-17, -hh - 21], [-19, -hh - 9]], ribbon, { amp: 0.4 })
    + poly([[0, -hh - 7], [17, -hh - 21], [19, -hh - 9]], ribbon, { amp: 0.4 })
    + oval(0, -hh - 8, 4.5, 4.5, ribbon);
  return group(x, y, 1, out, tilt);
}

// Fir tiers: [half width, base y, height].
const TIERS = [[98, -20, 100], [84, -74, 94], [68, -126, 88], [52, -176, 80], [34, -222, 70]];

function fir(x, y, s) {
  let out = rect(-13, -30, 26, 34, '#6b4330');
  TIERS.forEach(([w, b, hh], i) => {
    out += poly([[-w, b], [-w * 0.45, b - hh * 0.45], [0, b - hh], [w * 0.45, b - hh * 0.45], [w, b], [w * 0.66, b - 8], [w * 0.34, b + 6], [0, b - 5], [-w * 0.34, b + 6], [-w * 0.66, b - 8]], i % 2 ? '#2c8060' : '#226b52', { amp: 1.4, step: 9, c: 's2' });
    out += line(`M${f(-w * 0.62)} ${f(b - hh * 0.2)}Q0 ${b + 4} ${f(w * 0.55)} ${f(b - hh * 0.36)}`, GOLD, 3);
    out += poly([[-w, b], [-w * 0.72, b - 13], [-w * 0.55, b - 8], [-w * 0.74, b - 4]], SNOW, { amp: 0.6 })
      + poly([[w, b], [w * 0.72, b - 13], [w * 0.55, b - 8], [w * 0.74, b - 4]], SNOW, { amp: 0.6 });
  });
  [[-46, -46, RED], [38, -52, GOLD], [-20, -106, GOLD], [46, -96, RED], [12, -152, RED], [-30, -150, '#4f8fe0'], [-6, -204, GOLD], [18, -228, '#4f8fe0'], [8, -68, '#4f8fe0']].forEach(([a, b, c]) => {
    out += rect(a - 3, b - 12, 6, 5, '#e8d9a0', { c: '' }) + oval(a, b, 8.5, 8.5, c) + oval(a - 3, b - 3, 2.4, 2.4, '#fff', { c: '' });
  });
  out += star(0, -298, 27, 5, GOLD, { c: 's2' }) + star(0, -298, 13, 5, '#fff0a8', { c: '' });
  return group(x, y, s, out);
}

function lights(phase) {
  const spots = [[-70, -30], [-30, -34], [18, -36], [66, -28], [-55, -82], [-8, -86], [28, -80], [58, -86], [-42, -130], [2, -132], [36, -138], [-22, -182], [20, -180], [-10, -238], [14, -260], [-2, -166], [-60, -52], [74, -52]];
  return spots.map(([a, b], i) => (i % 2 === phase
    ? dot(a, b, 10, BULBS[(i >> 1) % 4], 0.3) + dot(a, b, 4.5, BULBS[(i >> 1) % 4]) + dot(a - 1, b - 1.5, 1.4, '#fff')
    : '')).join('');
}

function candleWindow(x, y, w, hh) {
  return rect(x - w / 2 - 4, y - 4, w + 8, hh + 8, '#5a3326')
    + rect(x - w / 2, y, w, hh, '#ffbe4a', { c: '' })
    + dot(x, y + hh * 0.36, w * 0.36, '#fff0b0', 0.8)
    + rect(x - 2.5, y + hh * 0.5, 5, hh * 0.5, '#fff8e8', { c: '' })
    + poly([[x, y + hh * 0.18], [x + 4, y + hh * 0.4], [x, y + hh * 0.5], [x - 4, y + hh * 0.4]], '#ff7a2a', { amp: 0.2, c: '' })
    + line(`M${x - w / 2} ${y}l6 ${hh * 0.45}M${x + w / 2} ${y}l-6 ${hh * 0.45}`, '#b8242f', 4)
    + oval(x, y + hh + 6, w * 0.7, 4, SNOW);
}

function cottage(x, y, s, wall, door) {
  let out = rect(26, -142, 18, 44, '#8a4a44') + poly([[22, -146], [48, -146], [46, -136], [24, -137]], SNOW);
  [[36, -158, 7], [44, -171, 9], [54, -188, 12]].forEach(([a, b, r]) => { out += oval(a, b, r * 1.2, r, '#8fa0cf', { a: 'opacity=".55"' }); });
  out += rect(-60, -82, 120, 82, wall) + poly([[-62, -76], [0, -132], [62, -76]], wall);
  out += line('M-58 -60H58M-58 -38H58M-58 -17H58', 'rgba(40,15,10,.22)', 2);
  out += poly([[-78, -72], [0, -140], [78, -72], [68, -63], [0, -120], [-68, -63]], '#6e2f3c', { c: 's2' });
  out += poly([[-82, -76], [-2, -148], [4, -147], [82, -76], [74, -70], [62, -80], [50, -77], [34, -104], [18, -105], [0, -127], [-20, -108], [-36, -105], [-54, -79], [-66, -81], [-73, -70]], SNOW, { amp: 1.6 });
  out += candleWindow(-33, -58, 27, 30) + candleWindow(33, -58, 27, 30) + candleWindow(0, -103, 18, 17);
  out += rect(-12, -44, 24, 44, door) + oval(6, -22, 3, 3, GOLD);
  out += oval(0, -35, 8, 8, '#2c8060') + oval(0, -35, 3.5, 3.5, door, { c: '' }) + oval(0, -28, 3, 3, RED);
  for (let i = -3; i <= 3; i++) out += dot(i * 19, -74 + (i % 2 ? 4 : 0), 3.2, BULBS[(i + 3) % 4]);
  return group(x, y, s, out + oval(-52, 1, 32, 8, SNOW) + oval(50, 2, 36, 9, SNOW));
}

// A wooden sleigh with curled gold runners, loaded with gifts.
function sleigh(x, y, s) {
  let out = line('M-70 -4H52Q84 -6 80 -30Q76 -44 64 -36', '#d9a12f', 7) + line('M-44 -4L-38 -30M30 -4L26 -30', '#d9a12f', 6);
  out += gift(-36, -52, 40, 38, '#2c8060', GOLD, -7) + gift(8, -56, 36, 52, '#4f6fd0', '#fff0d0', 4) + gift(40, -52, 28, 28, GOLD, RED, 9);
  out += poly([[-80, -78], [-64, -82], [-52, -56], [46, -52], [62, -68], [74, -66], [64, -34], [50, -26], [-58, -26], [-72, -44]], '#c22b38', { c: 's2' });
  out += line('M-62 -44Q0 -32 60 -48', GOLD, 4) + star(0, -38, 9, 6, '#ffe08a');
  return group(x, y, s, out + oval(-20, 1, 54, 7, SNOW) + oval(38, 2, 44, 6, SNOW));
}

// The carol star: a painted paper star on a stick, with ribbons.
function carolStar(x, y, s) {
  let out = rect(-4, -110, 8, 112, '#8a5a34');
  [['#e0454f', -26], ['#4f9d4c', -12], ['#f0b429', 13], ['#4f8fe0', 27]].forEach(([c, d]) => {
    out += poly([[-3, -112], [4, -112], [d + 6, -62], [d, -68], [d - 6, -60]], c, { amp: 0.8 });
  });
  out += star(0, -138, 44, 8, '#c22b38', { c: 's2' }) + star(0, -138, 33, 8, GOLD) + oval(0, -138, 15, 15, '#2c8060') + star(0, -138, 11, 6, '#fff0d0');
  return group(x, y, s, out + oval(0, 0, 24, 7, SNOW));
}

function lamp(x, y, s) {
  let out = rect(-4, -150, 8, 150, '#2a2f4a') + rect(-9, -12, 18, 12, '#2a2f4a');
  out += dot(0, -168, 44, '#ffd36a', 0.16) + dot(0, -168, 28, '#ffd36a', 0.24);
  out += poly([[-14, -182], [14, -182], [10, -152], [-10, -152]], '#ffdc80') + poly([[-19, -182], [0, -198], [19, -182]], '#2a2f4a') + rect(-12, -153, 24, 6, '#2a2f4a');
  out += poly([[-15, -188], [0, -201], [15, -188], [6, -190], [0, -184], [-6, -190]], SNOW);
  out += poly([[0, -138], [-20, -148], [-18, -128]], RED) + poly([[0, -138], [20, -148], [18, -128]], RED) + oval(0, -138, 5, 5, RED);
  return group(x, y, s, out + oval(0, 1, 26, 7, SNOW));
}

// A garland along the beam, a ribbon around the post and gifts at the foot.
function decor() {
  let out = poly([[-226, -34], [-206, -45], [-160, -40], [-110, -47], [-66, -39], [-20, -46], [30, -41], [48, -31], [30, -28], [-10, -34], [-60, -29], [-120, -35], [-170, -28]], SNOW, { amp: 1.3, step: 9 });
  [40, 105, 175, 245, 315].forEach((y) => { out += poly([[-203, y + 22], [-170, y], [-170, y + 13], [-203, y + 35]], RED, { amp: 0.4 }); });
  const swags = [[-216, -150], [-150, -82], [-82, -14], [-14, 44]];
  swags.forEach(([a, b]) => {
    const sag = (t) => -19 + 4 * t * (1 - t) * 25;
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      out += oval(a + (b - a) * t, sag(t) + (i % 2) * 3, 8, 6.5, i % 2 ? '#2c8060' : '#1f6148', { amp: 1.4, step: 4 });
    }
    for (const [t, c] of [[0.28, GOLD], [0.52, RED], [0.76, '#7fe0ff']]) {
      out += dot((a + (b - a) * t), sag(t) + 8, 8, c, 0.3) + oval(a + (b - a) * t, sag(t) + 8, 3.8, 5, c);
    }
  });
  [-212, -150, -82, -14, 44].forEach((x) => {
    out += poly([[x, -19], [x - 9, 4], [x - 2, 0], [x, 8]], RED, { amp: 0.4 }) + poly([[x, -19], [x + 9, 4], [x + 2, 0], [x, 8]], RED, { amp: 0.4 })
      + oval(x, -19, 6, 6, GOLD);
  });
  out += oval(-184, 453, 54, 15, SNOW);
  return out + gift(-215, 459, 34, 30, '#4f6fd0', GOLD, -6) + gift(-148, 462, 42, 34, '#2c8060', RED, 5) + oval(-180, 463, 30, 8, SNOW);
}

function scene(ctx) {
  const { W, H, s, cx, oy, gy, hz, narrow, keepIn, sprite } = ctx;
  let back = sky(W, H, [[0, '#0e1a44'], [0.45, '#25356f'], [0.72, '#5a4a86'], [0.9, '#e09064']]);
  for (let i = 0; i < 46; i++) back += dot(rnd(0, W), rnd(0, hz * 0.55), rnd(0.8, 2), '#ffe9a8', rnd(0.45, 1));
  for (let i = 0; i < 7; i++) back += star(rnd(0, W), rnd(10, hz * 0.45), rnd(5, 9), 6, '#ffd766', { c: '' });
  // A full paper moon, clear of the gallows.
  const [mx, my, mr] = narrow ? [30, H * 0.19, 18] : [keepIn(cx - 278 * s, 36 * s), oy + 92 * s, 28 * s];
  back += dot(mx, my, mr * 1.7, '#ffe9a8', 0.1) + dot(mx, my, mr * 1.3, '#ffe9a8', 0.16) + oval(mx, my, mr, mr, '#ffedb0', { c: 's2' })
    + oval(mx - mr * 0.35, my - mr * 0.2, mr * 0.18, mr * 0.16, '#f4d98c', { c: '' }) + oval(mx + mr * 0.3, my + mr * 0.35, mr * 0.24, mr * 0.2, '#f4d98c', { c: '' });
  sprite({ x: W * (narrow ? 0.9 : 0.57), y: narrow ? H * 0.3 : 62, scale: narrow ? 0.62 : 0.85, box: CLOUD_BOX, markup: cloud('#54639c'), motion: { driftX: [28, 41] } });

  let front = ridge(W, H, [hz - 150, hz - 110, hz - 168, hz - 100, hz - 140, hz - 118, hz - 160], '#3b4b85');
  // Far roofs with small lit windows.
  for (let i = 0, n = narrow ? 8 : 24; i < n; i++) {
    const x = (W * (i + rnd(0.2, 0.8))) / n;
    const y = hz - rnd(52, 84);
    const w = rnd(17, 26);
    front += rect(x - w, y - 24, w * 2, 60, '#2c3768') + poly([[x - w - 5, y - 22], [x, y - 46 - rnd(0, 10)], [x + w + 5, y - 22]], '#8ea3d4')
      + rect(x - 10, y - 14, 7, 9, GOLD, { c: '' }) + rect(x + 4, y - 14, 7, 9, i % 3 ? GOLD : '#1d2650', { c: '' });
  }
  front += ridge(W, H, [hz - 40, hz - 60, hz - 34, hz - 58, hz - 30, hz - 54, hz - 44], '#9db3df');

  const treeScale = narrow ? 0.62 : 1.14 * s;
  const treeX = narrow ? W - 56 : cx + 190 * s;
  const treeY = narrow ? hz - 4 : hz + 26 * s;
  if (narrow) {
    front += cottage(W * 0.13, hz - 6, 0.7, '#a85a3e', '#2c5f4e') + cottage(W * 0.47, hz - 30, 0.52, '#4d6a9e', '#8d3f3a');
  } else {
    front += cottage(cx - 320 * s, hz - 2, 0.95 * s, '#4d6a9e', '#8d3f3a') + cottage(cx - 85 * s, hz - 18, 0.84 * s, '#a85a3e', '#2c5f4e')
      + cottage(cx + 80 * s, hz - 30, 0.62 * s, '#7a5a92', '#8d3f3a') + cottage(W * 0.93, hz - 8, 1, '#a85a3e', '#2c5f4e')
      + cottage(W * 0.64, hz - 22, 0.8, '#4d6a9e', '#8d3f3a');
  }
  const spruce = { dark: '#2d5a68', light: '#3a6c78', snow: SNOW };
  for (const [x, y, k] of narrow ? [[W * 0.29, hz - 16, 0.55], [W * 0.66, hz - 22, 0.5]] : [[cx - 250 * s, hz - 10, 0.8 * s], [cx - 392 * s, hz + 8, 1.05 * s], [cx - 20 * s, hz - 34, 0.6 * s], [cx + 130 * s, hz - 30, 0.55 * s], [W * 0.58, hz - 8, 1], [W * 0.99, hz + 8, 1.3]]) {
    front += pine(x, y, k, spruce);
  }
  // A string of bulbs sags between the houses.
  const strings = narrow ? [[0, W * 0.6, hz - 92]] : [[cx - 320 * s, cx - 85 * s, hz - 128 * s], [cx - 85 * s, cx + 150 * s, hz - 122 * s]];
  for (const [a, b, y] of strings) {
    front += line(`M${f(a)} ${f(y)}Q${f((a + b) / 2)} ${f(y + 44)} ${f(b)} ${f(y)}`, '#1b2447', 2);
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const bx = a + (b - a) * t;
      const by = y + 88 * t * (1 - t) + 6;
      front += dot(bx, by, 7, BULBS[i % 4], 0.28) + oval(bx, by, 3.2, 4.4, BULBS[i % 4]);
    }
  }
  front += fir(treeX, treeY, treeScale);
  [0, 1].forEach((phase) => sprite({
    x: treeX, y: treeY, scale: treeScale, box: [-110, -290, 220, 280], markup: lights(phase), above: true,
    motion: { pulse: [0.75, 2.4 + phase * 1.1] },
  }));

  front += ridge(W, H, [gy - 44 * s, gy - 30 * s, gy - 42 * s, gy - 26 * s, gy - 38 * s], SHADE);
  if (narrow) {
    front += carolStar(keepIn(cx - 138 * s, 26), gy - 6 * s, 0.56) + sleigh(keepIn(cx + 112 * s, 50), gy + 14 * s, 0.6);
  } else {
    front += lamp(keepIn(cx - 258 * s, 24 * s), gy - 12 * s, 0.86 * s) + carolStar(cx - 146 * s, gy - 4 * s, 0.86 * s);
    front += gift(treeX - 62 * s, gy - 12 * s, 36 * s, 30 * s, RED, GOLD, -5) + sleigh(keepIn(cx + 186 * s, 66 * s), gy + 12 * s, 0.86 * s);
    front += gift(W * 0.7, gy + 12, 44, 40, '#2c8060', RED, -4) + gift(W * 0.73, gy + 16, 32, 28, GOLD, RED, 8) + gift(W * 0.89, gy + 12, 40, 34, '#4f6fd0', GOLD, 6) + lamp(W * 0.96, gy + 2, 0.8);
  }
  front += ridge(W, H, [gy + 28 * s, gy + 44 * s, gy + 24 * s, gy + 40 * s], SNOW);
  for (let i = 0; i < 9; i++) front += oval(W * 0.05 + i * 25 * s, gy + 44 * s - i * 2 + (i % 2) * 9, 6 * s, 3 * s, SHADE, { c: '' });
  return [back, front];
}

export default {
  id: 'craciun',
  name: 'Crăciun',
  palette: {
    '--ink': '#1e2748',
    '--card': '#fdf3e0',
    '--key': '#fffaf0',
    '--key-text': '#1e2748',
    '--key-hit': '#2c7a46',
    '--key-miss': '#dccdb0',
    '--accent': '#b8242f',
    '--accent-text': '#ffffff',
    '--title': '#ffd766',
    '--title-outline': '#13214a',
  },
  gallows: { wood: '#a8663a', dark: '#85482a', decor },
  man: {
    skin: '#f7cfa6',
    sleeve: RED,
    mitten: '#2f9a62',
    cuff: SNOW,
    leg: '#f4f1ea',
    legStripe: RED,
    boot: '#2a7a50',
    bootTrim: GOLD,
    harness: { strap: '#6b4128', buckle: GOLD },
    // A long green elf cap with a fur brim, a gold bell and a paper star.
    hat: () => poly([[-62, 118], [-46, 88], [-18, 70], [20, 66], [56, 72], [84, 90], [100, 122], [86, 124], [74, 104], [56, 96], [62, 118]], '#2f9a62', { c: 's2' })
      + line('M-34 92Q10 70 62 82', '#1f7048', 3)
      + oval(95, 132, 12, 12, GOLD, { c: 's2' }) + line('M86 134h18M95 134v8', '#9a6a10', 2.5) + dot(91, 128, 3, '#fff2b8')
      + poly([[-76, 126], [-70, 110], [-56, 107], [-42, 99], [-22, 102], [0, 96], [22, 102], [42, 99], [56, 107], [70, 110], [76, 126], [62, 130], [44, 120], [22, 123], [0, 118], [-22, 123], [-44, 120], [-62, 130]], SNOW, { amp: 1.4, step: 7, c: 's2' })
      + star(30, 88, 11, 6, GOLD),
    torso: () => {
      let out = poly([[-36, 212], [36, 212], [50, 240], [60, 303], [30, 309], [0, 305], [-30, 309], [-60, 303], [-50, 240]], RED, { c: 's2' });
      out += rect(-7, 222, 14, 82, SNOW, { c: '' });
      [233, 274, 292].forEach((y) => { out += oval(0, y, 5, 5, GOLD); });
      out += line('M-46 279q12 9 24 0M22 279q12 9 24 0', '#8f1d29', 3);
      return out + poly([[-61, 296], [-44, 302], [-28, 299], [-14, 304], [0, 300], [14, 304], [28, 299], [44, 302], [61, 296], [62, 310], [44, 315], [28, 311], [14, 317], [0, 312], [-14, 317], [-28, 311], [-44, 315], [-62, 310]], SNOW, { amp: 1.2, step: 7 });
    },
    // A pointed green collar with little bells.
    scarf: () => poly([[-46, 212], [-20, 222], [0, 225], [20, 222], [46, 212], [50, 232], [34, 252], [26, 234], [13, 260], [0, 236], [-13, 260], [-26, 234], [-34, 252], [-50, 232]], '#2f9a62', { c: 's2' })
      + [[-34, 255], [-13, 263], [13, 263], [34, 255]].map(([x, y]) => oval(x, y, 5.5, 5.5, GOLD) + dot(x, y + 2, 1.6, '#8a5a10')).join(''),
  },
  confetti: [RED, GOLD, '#2f9a62', '#ffffff', '#7fe0ff'],
  particles: { motion: 'fall', count: 70, colors: ['#ffffff', '#e4eeff'], size: [1.2, 3.4], speed: [12, 30], sway: 16 },
  scene,
};
