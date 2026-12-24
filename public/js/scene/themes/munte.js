import { poly, oval, rect, line, group, ridge, sky, rnd } from '../paper.js';
import { mountain, pine, house, cloud, CLOUD_BOX } from '../props.js';

const SNOW = '#fff';

function busSign(x, y, s) {
  let out = rect(-5, -150, 10, 150, '#6d7287');
  out += rect(-38, -205, 76, 72, '#2f6fb3', { amp: 0.8 }) + rect(-30, -197, 60, 56, SNOW);
  out += poly([[-20, -188], [20, -188], [23, -183], [23, -156], [-23, -156], [-23, -183]], '#2f6fb3', { amp: 0.3 });
  out += rect(-17, -183, 15, 13, '#dff0ff', { c: '' }) + rect(2, -183, 15, 13, '#dff0ff', { c: '' });
  out += oval(-13, -154, 6, 6, '#2b2d4a') + oval(13, -154, 6, 6, '#2b2d4a');
  out += rect(-34, -128, 68, 22, '#fdf6e6') + '<text x="0" y="-112" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2d4a">STAȚIE</text>';
  out += poly([[-41, -205], [-30, -216], [0, -211], [28, -217], [41, -204], [20, -200], [0, -204], [-24, -199]], SNOW);
  return group(x, y, s, out + oval(0, 0, 26, 7, SNOW));
}

function snowman(x, y, s) {
  let out = oval(0, -30, 38, 34, SNOW, { c: 's2' }) + oval(0, -74, 27, 25, SNOW, { c: 's2' }) + oval(0, -107, 20, 19, SNOW, { c: 's2' });
  out += line('M-24 -76L-52 -98M-43 -91L-52 -88M24 -74L52 -90M43 -85L47 -97', '#6b4a35', 4);
  out += poly([[-22, -94], [22, -94], [20, -84], [-20, -84]], '#d8483f') + poly([[6, -88], [18, -88], [22, -62], [12, -64]], '#d8483f');
  out += oval(-7, -111, 3, 3, '#2b2d4a') + oval(7, -111, 3, 3, '#2b2d4a') + poly([[0, -107], [22, -101], [0, -100]], '#f4861f', { amp: 0.3 });
  [-70, -56, -38].forEach((b) => { out += oval(0, b, 3.5, 3.5, '#2b2d4a'); });
  out += poly([[-18, -122], [18, -122], [14, -140], [-13, -142]], '#2f6fb3') + rect(-23, -125, 46, 7, '#24568c');
  return group(x, y, s, out);
}

function scene(ctx) {
  const { W, H, s, cx, gy, hz, narrow, keepIn, sprite } = ctx;
  const k = narrow ? 0.78 : 1.05;
  let out = sky(W, H, [[0, '#6fbbe8'], [0.75, '#d9f1fb']]);
  out += oval(W * (narrow ? 0.88 : 0.53), narrow ? H * 0.27 : 100, 46 * k, 46 * k, '#ffe58a', { c: 's2' });
  const clouds = narrow ? [[0.07, hz * 0.42, 0.8], [0.93, 98, 0.7]] : [[0.565, 190, 0.75], [0.425, 62, 0.6]];
  clouds.forEach(([x, y, size], i) => sprite({ x: W * x, y, scale: k * size, box: CLOUD_BOX, markup: cloud(), motion: { driftX: [35, 34 + i * 12] } }));
  const peaks = narrow ? [[40, 290, 330], [330, 330, 300], [190, 300, 210]] : [[170, 560, 420], [640, 520, 370], [1050, 620, 450], [1350, 460, 330], [430, 420, 250]];
  let front = '';
  peaks.forEach(([x, w, h], i) => {
    front += mountain((x * W) / (narrow ? 390 : 1366), hz - 30, w, h * (narrow ? 0.95 : 1), ['#94afd1', '#86a2c7', '#a7c0dc'][i % 3], '#f7fbff');
  });
  front += ridge(W, H, [hz - 90, hz - 130, hz - 70, hz - 105, hz - 60, hz - 120, hz - 80], '#c4dcf0');
  for (let i = 0, n = narrow ? 9 : 26; i < n; i++) {
    front += pine((W * (i + rnd(0.1, 0.9))) / n, hz - rnd(52, 76), k * rnd(0.45, 0.66), { dark: '#56897f', light: '#679b8f' });
  }
  front += ridge(W, H, [hz - 40, hz - 62, hz - 38, hz - 55, hz - 30, hz - 58, hz - 42], '#e3f0fb');
  if (narrow) {
    front += house(W * 0.1, hz - 8, 0.62, '#d9925a', '#5b7a52') + house(W * 0.89, hz - 30, 0.64, '#7fa7a0', '#8d3f3a');
    front += pine(W * 0.29, hz - 18, 0.8) + pine(W * 0.99, hz + 10, 0.9);
  } else {
    front += pine(cx - 345 * s, hz + 2, 1.35 * s) + house(cx - 105 * s, hz - 20, 0.92 * s, '#d9925a', '#5b7a52') + pine(cx + 105 * s, hz - 22, 1.05 * s);
    front += house(cx + 200 * s, hz - 6, 1.1 * s, '#7fa7a0', '#8d3f3a') + pine(cx + 295 * s, hz + 8, 1.2 * s);
    front += house(W * 0.93, hz - 20, 0.9, '#c9675a', '#3d4f7c') + pine(W * 0.99, hz + 20, 1.5);
  }
  front += ridge(W, H, [gy - 48 * s, gy - 34 * s, gy - 44 * s, gy - 30 * s, gy - 42 * s], '#f6fbff');
  for (let i = 0; i < 9; i++) front += oval(W * 0.04 + i * 24 * s, gy + 40 * s - i * 3 + (i % 2) * 9, 6 * s, 3.2 * s, '#cfe0f1', { c: '' });
  const man = 0.92 * s;
  const sign = (narrow ? 0.7 : 0.92) * s;
  const snowX = keepIn(cx + (narrow ? 118 : 222) * s, 55 * man);
  // The sign stands right of the man when there is room, else between the post and the boots.
  const signX = narrow || snowX - cx < 205 * s ? cx - 112 * s : cx + 140 * s;
  front += busSign(signX, gy - 8 * s, sign);
  front += snowman(snowX, gy + 10 * s, man * (narrow ? 0.85 : 1));
  front += ridge(W, H, [gy + 30 * s, gy + 46 * s, gy + 26 * s, gy + 42 * s], '#e8f3fd');
  return [out, front];
}

export default {
  id: 'munte',
  name: 'La munte',
  palette: {
    '--ink': '#2b2d4a',
    '--card': '#fdf6e6',
    '--key': '#ffffff',
    '--key-text': '#2b2d4a',
    '--key-hit': '#2f7a36',
    '--key-miss': '#d9ccb1',
    '--accent': '#c03a32',
    '--accent-text': '#ffffff',
    '--title': '#fffaf0',
    '--title-outline': '#2f4a78',
  },
  gallows: {
    wood: '#b9773f',
    dark: '#9a5e30',
    decor: () => poly([[-226, -34], [-212, -45], [-170, -40], [-124, -46], [-80, -39], [-30, -46], [28, -41], [48, -31], [38, -27], [20, -33], [-20, -31], [-30, -23], [-44, -32], [-140, -34], [-150, -24], [-162, -33]], SNOW, { amp: 1.3, step: 9 })
      + oval(-184, 452, 52, 15, SNOW) + oval(-160, 458, 40, 11, SNOW) + oval(-220, 456, 16, 9, SNOW),
  },
  man: {
    skin: '#f7cfa6',
    sleeve: '#c0395a',
    mitten: '#f0b429',
    leg: '#3d4f7c',
    boot: '#5a3a2c',
    // Knitted stocking cap with a drooping tail and a tassel.
    hat: () => {
      let out = poly([[-66, 130], [-58, 100], [-34, 80], [0, 70], [36, 74], [66, 86], [86, 108], [92, 140], [78, 141], [70, 116], [56, 106], [66, 130]], '#2e9c9a', { c: 's2' });
      out += poly([[-49, 92], [-34, 80], [-10, 73], [-4, 102], [-32, 108]], '#fdf1d6') + poly([[28, 73], [50, 79], [42, 108], [22, 103]], '#fdf1d6');
      out += poly([[-72, 135], [-70, 117], [-42, 104], [0, 99], [42, 104], [70, 117], [72, 135], [40, 124], [0, 120], [-40, 124]], '#f0b429', { c: 's2' });
      for (let x = -56; x <= 56; x += 14) out += line(`M${x} ${Math.round(105 + (x * x) / 280)}l${Math.round(x / 3) / 10} 14`, 'rgba(120,70,0,.35)', 2.5);
      return out + poly([[80, 137], [96, 138], [103, 166], [94, 160], [89, 169], [83, 160], [73, 164]], '#f0b429', { amp: 0.5, step: 7 }) + rect(77, 133, 21, 9, '#d8483f');
    },
    torso: () => {
      let out = poly([[-36, 212], [36, 212], [50, 240], [58, 305], [30, 313], [0, 309], [-30, 313], [-58, 305], [-50, 240]], '#c0395a', { c: 's2' });
      out += line('M0 232V308', 'rgba(70,10,30,.45)', 2.5);
      [274, 293].forEach((y) => { out += line(`M-14 ${y}H12`, '#4a2a20', 2) + poly([[5, y - 5], [20, y - 3], [19, y + 4], [4, y + 3]], '#e8c48a', { amp: 0.2 }); });
      return out + poly([[-46, 278], [-20, 281], [-22, 296], [-44, 293]], '#a32c4a') + poly([[46, 278], [20, 281], [22, 296], [44, 293]], '#a32c4a');
    },
    scarf: () => poly([[-46, 212], [-20, 222], [0, 225], [20, 222], [46, 212], [47, 229], [24, 238], [0, 241], [-24, 238], [-47, 229]], '#f0b429', { c: 's2' })
      + poly([[-32, 231], [-12, 236], [-15, 274], [-21, 269], [-25, 276], [-30, 269], [-37, 273]], '#f0b429')
      + line('M-35 254l20 3M-36 263l20 3', '#d8483f', 3.5),
  },
  particles: { motion: 'fall', count: 70, colors: ['#fff'], size: [1.4, 3.6], speed: [14, 34], sway: 14 },
  scene,
};
