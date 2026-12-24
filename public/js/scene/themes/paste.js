import { poly, oval, rect, line, dot, group, ridge, sky, rnd, f } from '../paper.js';
import { cloud, CLOUD_BOX } from '../props.js';

const PINK = ['#ffb7cc', '#ff9dbb', '#ffd3e0'];

// Painted egg, centred on its base. Narrow at the top, with a pattern cut to its width.
function egg(x, y, s, base, ink, second, pattern, tilt = 0) {
  const half = (v) => 34 * Math.sqrt(Math.max(0, 1 - v * v)) * (1 + 0.14 * v);
  const py = (v) => -46 + 46 * v;
  const shell = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * 6.2832;
    return [34 * Math.cos(a) * (1 + 0.14 * Math.sin(a)), py(Math.sin(a))];
  });
  let out = poly(shell, base, { amp: 0.5, step: 7, c: 's2' });
  const band = (v, colour, width) => line(`M${f(-half(v) + 1)} ${f(py(v))}Q0 ${f(py(v) + 7)} ${f(half(v) - 1)} ${f(py(v))}`, colour, width);
  const zig = (v, colour) => {
    const w = half(v) - 3;
    const pts = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      return `${i ? 'L' : 'M'}${f(-w + 2 * w * t)} ${f(py(v) + (i % 2 ? -6 : 6) + 14 * t * (1 - t))}`;
    });
    return line(pts.join(''), colour, 3.2);
  };
  if (pattern === 'zigzag') {
    out += band(-0.42, second, 3) + zig(-0.02, ink) + band(-0.2, ink, 2.5) + band(0.18, ink, 2.5) + zig(0.45, second) + band(0.66, ink, 2.5);
    out += dot(0, py(-0.66), 4, second) + dot(-11, py(-0.6), 2.5, ink) + dot(11, py(-0.6), 2.5, ink);
  } else if (pattern === 'dots') {
    out += band(-0.3, ink, 3) + band(0.34, ink, 3);
    [-18, -6, 6, 18].forEach((a) => { out += dot(a, py(0.04) + 3, 4.4, second); });
    [-14, 0, 14].forEach((a) => { out += dot(a, py(-0.56) + 3, 3.2, ink) + dot(a * 1.3, py(0.62) + 3, 3.4, ink); });
    out += dot(0, py(-0.8), 3, second);
  } else {
    out += line(`M0 ${f(py(0.82))}Q-7 ${f(py(0))} 0 ${f(py(-0.76))}`, ink, 3);
    [0.45, 0.05, -0.35].forEach((v) => {
      for (const m of [-1, 1]) {
        out += poly([[-3 * m, py(v) + 6], [8 * m, py(v) - 9], [23 * m, py(v) - 9], [15 * m, py(v) + 3]], m > 0 ? second : ink, { amp: 0.2, c: '' });
      }
    });
    out += dot(0, py(-0.8), 4.5, second);
  }
  out += line('M-22 -54Q-21 -74 -9 -83', 'rgba(255,255,255,.6)', 4.5);
  return group(x, y, s, out, tilt);
}

const EGGS = [['#c8323c', '#2e1c28', '#ffd34d', 'zigzag'], ['#f0b429', '#8d2330', '#fff6dc', 'leaves'], ['#2f7fb8', '#fff6dc', '#ffd34d', 'dots'], ['#3f9a58', '#fff6dc', '#ffcf4d', 'zigzag'], ['#7d4fb0', '#fff6dc', '#ffc2d6', 'leaves'], ['#ef7b3a', '#5a2030', '#fff6dc', 'dots']];
const paint = (i, x, y, s, tilt) => egg(x, y, s, ...EGGS[i % EGGS.length], tilt);

// Grass blades in front of a prop, so it sits in the meadow.
function tuft(x, y, s, fill = '#6dbb4a') {
  return group(x, y, s, poly([[-24, 2], [-20, -14], [-13, -4], [-8, -20], [-1, -5], [7, -18], [11, -4], [19, -13], [24, 2]], fill, { amp: 0.5, step: 7 }));
}

function flower(x, y, s, petal, heart = '#f7b928') {
  let out = line('M0 0Q-2 -10 0 -18', '#3f8a3a', 3);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.2832;
    out += oval(7 * Math.cos(a), -22 + 7 * Math.sin(a), 6, 6, petal, { c: '' });
  }
  return group(x, y, s, out + oval(0, -22, 4.5, 4.5, heart));
}

function tulip(x, y, s, colour) {
  return group(x, y, s, line('M0 0V-30', '#3f8a3a', 4) + poly([[0, -4], [-14, -22], [-10, -6]], '#4f9d46') + poly([[0, -6], [13, -24], [10, -8]], '#4f9d46')
    + poly([[-11, -46], [-5, -38], [0, -49], [5, -38], [11, -46], [10, -30], [0, -24], [-10, -30]], colour, { amp: 0.3, step: 7 }));
}

function blossomTree(x, y, s) {
  let out = poly([[-22, 0], [-12, -40], [-14, -100], [-48, -150], [-62, -186], [-42, -160], [-8, -136], [-10, -188], [0, -224], [7, -176], [8, -128], [40, -168], [66, -184], [44, -148], [15, -102], [13, -40], [24, 0], [0, -7]], '#7a5138', { amp: 1.2, step: 10, c: 's2' });
  out += line('M-4 -20Q4 -60 -3 -96', 'rgba(50,25,10,.3)', 3);
  const crowns = [[-66, -186, 46], [62, -188, 48], [-22, -232, 56], [34, -238, 46], [2, -188, 40], [-92, -150, 30], [92, -152, 31], [-44, -150, 24], [46, -146, 25]];
  crowns.forEach(([a, b, r], i) => { out += oval(a, b, r * 1.12, r * 0.9, PINK[i % 2], { amp: 3.2, step: 9, c: 's2' }); });
  crowns.forEach(([a, b, r], i) => {
    if (i < 5) out += oval(a - r * 0.2, b - r * 0.26, r * 0.66, r * 0.46, PINK[2], { amp: 2.4, step: 8, c: '' });
    for (let k = 0; k < 4; k++) {
      const px = a + rnd(-r * 0.75, r * 0.75);
      const py = b + rnd(-r * 0.5, r * 0.55);
      for (let j = 0; j < 5; j++) out += dot(px + 4.4 * Math.cos(j * 1.2566), py + 4.4 * Math.sin(j * 1.2566), 3.6, '#fff8fb');
      out += dot(px, py, 2.6, '#e8628c');
    }
  });
  return group(x, y, s, out);
}

function basket(x, y, s) {
  let out = line('M-44 -40Q-42 -108 0 -108Q42 -108 44 -40', '#9a6128', 9);
  out += paint(2, -26, -26, 0.46, -18) + paint(0, 2, -32, 0.52, 3) + paint(1, 28, -26, 0.46, 20);
  out += poly([[-52, -42], [52, -42], [40, 0], [-40, 0]], '#d9953f', { c: 's2' });
  for (const yy of [-30, -19, -8]) out += line(`M-46 ${yy}q8 -7 15 0t15 0t16 0t16 0t15 0t15 0`, '#a86a24', 3);
  out += rect(-55, -47, 110, 11, '#b87a2e');
  out += poly([[0, -96], [-20, -110], [-18, -88]], '#e8628c') + poly([[0, -96], [20, -110], [18, -88]], '#e8628c') + oval(0, -97, 6, 6, '#c94470');
  return group(x, y, s, out);
}

function chick(x, y, s, side = 1) {
  let body = line('M-8 -5v6l-5 2M8 -5v6l5 2', '#d97a18', 3) + oval(-2, -22, 22, 19, '#ffd83a', { c: 's2' }) + oval(9, -46, 16, 15, '#ffe25c');
  body += poly([[-22, -28], [-33, -34], [-22, -15]], '#ffd83a', { amp: 0.4 }) + poly([[-14, -28], [4, -26], [-2, -13], [-14, -16]], '#f4bf1f');
  body += poly([[21, -49], [34, -44], [21, -40]], '#f28a1c', { amp: 0.2 }) + dot(13, -49, 2.8, '#2a2036') + dot(12, -50, 1, '#fff');
  body += line('M7 -60q-2 -9 4 -10M9 -60q6 -7 10 -3', '#e8a712', 2.5);
  return group(x, y, s, `<g transform="scale(${side} 1)">${body}</g>`);
}

function rabbit(x, y, s) {
  let out = oval(30, -26, 13, 13, '#fff') + oval(2, -32, 34, 31, '#c9a27e', { c: 's2' }) + oval(14, -22, 22, 21, '#d8b591');
  out += oval(-12, -28, 18, 25, '#f4e3cf', { c: '' });
  out += group(-26, -92, 1, oval(0, -20, 9, 30, '#c9a27e') + oval(0, -20, 4, 22, '#f2a8b4', { c: '' }), -12);
  out += group(-6, -92, 1, oval(0, -20, 9, 30, '#c9a27e') + oval(0, -20, 4, 22, '#f2a8b4', { c: '' }), 20);
  out += oval(-18, -68, 27, 24, '#d8b591', { c: 's2' }) + oval(-24, -58, 14, 10, '#f4e3cf', { c: '' });
  out += oval(-27, -73, 4, 5, '#2a2036') + oval(-9, -73, 4, 5, '#2a2036') + dot(-28, -75, 1.4, '#fff') + dot(-10, -75, 1.4, '#fff');
  out += poly([[-27, -62], [-19, -62], [-23, -57]], '#e8627a', { amp: 0.2 }) + line('M-23 -57q-3 6 -8 4M-23 -57q3 6 8 4', '#8a5a44', 2);
  out += oval(-16, -3, 12, 6, '#f4e3cf') + oval(12, -2, 17, 7, '#f4e3cf');
  return group(x, y, s, out);
}

function butterfly(wing, inner) {
  let out = '';
  for (const m of [-1, 1]) {
    out += poly([[2 * m, -2], [14 * m, -22], [28 * m, -22], [27 * m, -6], [12 * m, 1]], wing, { amp: 0.4 })
      + poly([[2 * m, 1], [19 * m, 4], [21 * m, 17], [10 * m, 19]], wing, { amp: 0.4 })
      + oval(18 * m, -13, 5, 5, inner, { c: '' }) + dot(13 * m, 10, 3, inner);
  }
  return out + oval(0, 1, 3.5, 14, '#3b2a44') + line('M-1 -11q-3 -9 -9 -10M1 -11q3 -9 9 -10', '#3b2a44', 2);
}

// Flowering vine on the beam and post, a nest with a chick, eggs at the foot.
function decor() {
  let out = line('M-216 -20Q-180 -38 -150 -18T-84 -20T-18 -18T46 -20', '#4f8f3a', 5)
    + line('M-186 -18Q-212 30 -188 76T-188 172T-186 262T-188 356', '#4f8f3a', 5);
  const leaf = (x, y, r) => group(x, y, 1, poly([[0, 0], [7, -8], [18, -5], [12, 4]], '#6dbb4a', { amp: 0.3 }), r);
  [[-160, -22, -20], [-126, -16, 40], [-60, -18, 30], [-30, -24, -40], [20, -20, 35], [-192, 46, 160], [-184, 112, -10], [-192, 214, 190], [-185, 300, 0]].forEach((l) => { out += leaf(...l); });
  [[-204, -22], [-146, -20], [-96, -23], [-48, -16], [2, -22], [36, -17], [-196, 24], [-180, 140], [-196, 240], [-182, 336]].forEach(([x, y], i) => {
    out += flower(x, y + 17, 0.8, i % 3 === 1 ? '#fff8fb' : PINK[i % 2]);
  });
  // Two painted eggs hang from ribbons under the beam.
  [[-128, 30, 0, '#e8628c'], [-62, 20, 2, '#f0b429']].forEach(([x, y, i, ribbon]) => {
    out += line(`M${x} -6V${y - 4}`, ribbon, 2.5) + paint(i, x, y + 30, 0.36)
      + poly([[x, y - 4], [x - 10, y - 11], [x - 10, y + 1]], ribbon, { amp: 0.2 }) + poly([[x, y - 4], [x + 10, y - 11], [x + 10, y + 1]], ribbon, { amp: 0.2 });
  });
  out += paint(3, -214, 462, 0.46, -12) + paint(0, -156, 464, 0.54, 10);
  return out + tuft(-214, 462, 0.9) + tuft(-156, 465, 1) + tuft(-186, 458, 1.1);
}

function scene(ctx) {
  const { W, H, s, cx, oy, gy, hz, narrow, keepIn, sprite } = ctx;
  let back = sky(W, H, [[0, '#7fc8f2'], [0.55, '#bfe6fb'], [0.9, '#fff0c8']]);
  // Beside the man, so the card of a landscape phone does not hide the sun.
  const sx = narrow ? W * 0.9 : cx + 172 * s;
  const sy = narrow ? H * 0.2 : oy + 108 * s;
  const sr = narrow ? 30 : 30 * s;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.2832;
    back += poly([[sx + Math.cos(a - 0.11) * sr * 1.25, sy + Math.sin(a - 0.11) * sr * 1.25], [sx + Math.cos(a) * sr * 1.8, sy + Math.sin(a) * sr * 1.8], [sx + Math.cos(a + 0.11) * sr * 1.25, sy + Math.sin(a + 0.11) * sr * 1.25]], '#ffd95a', { c: '' });
  }
  back += oval(sx, sy, sr, sr, '#ffd95a', { c: 's2' }) + oval(sx, sy, sr * 0.72, sr * 0.72, '#ffe680', { c: '' });
  const clouds = narrow ? [[0.08, hz * 0.4, 0.75], [0.96, hz * 0.55, 0.55]] : [[0.56, H * 0.2, 0.75], [0.04, H * 0.11, 0.8]];
  clouds.forEach(([x, y, size], i) => sprite({ x: W * x, y, scale: size, box: CLOUD_BOX, markup: cloud('#ffffff'), motion: { driftX: [32, 36 + i * 13] } }));

  let front = ridge(W, H, [hz - 150, hz - 215, hz - 130, hz - 185, hz - 120, hz - 205, hz - 150], '#a9d9a0');
  for (let i = 0, n = narrow ? 8 : 22; i < n; i++) {
    const x = (W * (i + rnd(0.1, 0.9))) / n;
    const y = hz - rnd(96, 128);
    front += rect(x - 2, y, 4, 20, '#8a6a4a', { c: '' }) + oval(x, y - 6, rnd(11, 17), rnd(12, 17), i % 3 ? '#fff3f7' : '#ffbdd0', { amp: 1.8, step: 6 });
  }
  front += ridge(W, H, [hz - 100, hz - 72, hz - 126, hz - 66, hz - 112, hz - 78, hz - 100], '#8cca6e');
  const cot = (x, y, k, roof) => group(x, y, k, rect(-32, -40, 64, 42, '#fdf1da') + poly([[-42, -36], [0, -74], [42, -36]], roof, { c: 's2' })
    + rect(-8, -24, 16, 26, '#7a5138') + rect(-26, -30, 13, 13, '#6fb8dc') + rect(13, -30, 13, 13, '#6fb8dc'));
  front += narrow ? cot(W * 0.14, hz - 66, 0.75, '#c8543f') : cot(cx - 118 * s, hz - 80, 0.9 * s, '#c8543f') + cot(cx - 58 * s, hz - 62, 0.68 * s, '#3f7fa8') + cot(W * 0.63, hz - 70, 1.1, '#c8543f');
  front += ridge(W, H, [hz - 40, hz - 62, hz - 30, hz - 52, hz - 34, hz - 60, hz - 42], '#74bd52');

  if (narrow) {
    front += blossomTree(W - 30, hz - 4, 0.66) + blossomTree(W * 0.07, hz - 20, 0.42);
  } else {
    front += blossomTree(cx - 322 * s, hz + 2, 0.86 * s) + blossomTree(cx + 214 * s, hz + 18 * s, 1.08 * s) + blossomTree(W * 0.95, hz + 14, 1.05);
  }
  front += ridge(W, H, [gy - 48 * s, gy - 32 * s, gy - 44 * s, gy - 28 * s, gy - 40 * s], '#8fd05c');
  for (let i = 0, n = narrow ? 12 : 40; i < n; i++) {
    front += flower((W * (i + rnd(0.1, 0.9))) / n, gy - rnd(4, 30) * s, rnd(0.4, 0.65) * s, ['#fff', '#ffd3e0', '#fff27a', '#c9a8f0'][i % 4]);
  }
  const prop = (x, y, k, drawing, width = 1) => drawing(x, y, k) + tuft(x - 20 * k * width, y + 4 * k, k) + tuft(x + 22 * k * width, y + 6 * k, 0.8 * k);
  const eggAt = (i, tilt) => (x, y, k) => paint(i, x, y, k, tilt);
  if (narrow) {
    front += prop(keepIn(cx + 112 * s, 34), gy + 8 * s, 0.62 * s, rabbit) 
      + prop(cx - 66 * s, gy + 22 * s, 0.46 * s, eggAt(2, 12));
  } else {
    front += prop(keepIn(cx - 122 * s, 26 * s), gy + 10 * s, 0.64 * s, eggAt(4, -8)) + prop(cx - 78 * s, gy + 17 * s, 0.46 * s, eggAt(3, 14));
    front += prop(keepIn(cx + 138 * s, 40 * s), gy - 6 * s, 0.78 * s, rabbit) + prop(keepIn(cx + 208 * s, 44 * s), gy + 16 * s, 0.82 * s, basket, 1.9);
    front += prop(keepIn(cx + 128 * s, 24 * s), gy + 30 * s, 0.62 * s, eggAt(0, -9)) + prop(cx - 290 * s, gy + 16 * s, 0.82 * s, eggAt(1, 8))
      + chick(cx - 246 * s, gy + 22 * s, 0.82 * s);
    front += prop(W * 0.67, gy + 12, 1, eggAt(5, -12)) + prop(W * 0.72, gy + 18, 0.8, eggAt(2, 10)) + chick(W * 0.79, gy + 16, 1, -1)
      + chick(W * 0.825, gy + 22, 0.75, -1) + prop(W * 0.92, gy + 14, 1, basket, 1.9);
  }
  front += ridge(W, H, [gy + 34 * s, gy + 48 * s, gy + 30 * s, gy + 44 * s], '#6dbb4a');
  const blooms = ['#e0454f', '#f7b928', '#b06ad0', '#ff7fa8'];
  for (let i = 0, n = narrow ? 7 : 20; i < n; i++) front += tulip((W * (i + rnd(0.2, 0.8))) / n, gy + rnd(48, 66) * s, rnd(0.6, 0.85) * s, blooms[i % 4]);

  const flyers = narrow
    ? [[34, H * 0.3, 0.6, '#ff8a3c'], [W - 36, H * 0.34, 0.68, '#b06ad0']]
    : [[cx - 240 * s, gy - 200 * s, 0.8 * s, '#ff8a3c'], [cx + 176 * s, gy - 262 * s, 0.9 * s, '#b06ad0'], [W * 0.56, 370, 0.8, '#f06292']];
  flyers.forEach(([x, y, k, colour], i) => sprite({
    x, y, scale: k, box: [-32, -26, 64, 48], markup: butterfly(colour, '#fff0a8'), above: true,
    motion: { driftX: [20, 8 + i * 2], bobY: [14, 3.6 + i * 0.8], sway: [12, 4 + i] },
  }));
  return [back, front];
}

// One ear from the headband. The second one bends at the tip.
const ears = () => poly([[-46, 108], [-60, 82], [-62, 60], [-52, 49], [-38, 54], [-28, 76], [-18, 104]], '#fff', { c: 's2', step: 9 })
  + poly([[-41, 98], [-51, 76], [-52, 62], [-45, 59], [-37, 70], [-28, 96]], '#f7a8bd', { amp: 0.4, c: '' })
  + poly([[18, 104], [28, 76], [46, 58], [68, 55], [88, 68], [94, 90], [82, 92], [68, 76], [52, 78], [46, 108]], '#fff', { c: 's2', step: 9 })
  + poly([[28, 96], [36, 78], [50, 66], [64, 64], [52, 74], [40, 98]], '#f7a8bd', { amp: 0.4, c: '' });

export default {
  id: 'paste',
  name: 'Paște',
  palette: {
    '--ink': '#3b2a55',
    '--card': '#fffaf0',
    '--key': '#ffffff',
    '--key-text': '#3b2a55',
    '--key-hit': '#2f7a36',
    '--key-miss': '#e2d8c4',
    '--accent': '#a8326e',
    '--accent-text': '#ffffff',
    '--title': '#ffffff',
    '--title-outline': '#6a3d86',
  },
  gallows: { wood: '#c98a52', dark: '#a86c3c', decor },
  man: {
    skin: '#f7cfa6',
    sleeve: '#ef6a5e',
    sleeveStripe: '#fff3dc',
    mitten: '#fff',
    cuff: '#f7a8bd',
    leg: '#6b4ab0',
    boot: '#f4b51f',
    bootTrim: '#fff',
    // Rabbit ears on a band with a daisy chain.
    hat: () => {
      let out = ears() + poly([[-72, 132], [-58, 112], [-32, 101], [0, 97], [32, 101], [58, 112], [72, 132], [56, 126], [30, 114], [0, 111], [-30, 114], [-56, 126]], '#7d4fb0', { c: 's2' });
      [[-44, 108], [0, 101], [44, 108]].forEach(([x, y], i) => {
        for (let j = 0; j < 6; j++) out += oval(x + 8 * Math.cos(j * 1.047), y + 8 * Math.sin(j * 1.047), 5.5, 5.5, i === 1 ? '#ffd95a' : '#fff', { c: '' });
        out += oval(x, y, 4.5, 4.5, i === 1 ? '#ef7b3a' : '#f7b928');
      });
      return out;
    },
    // Dungarees over a striped shirt, with a carrot in the pocket.
    torso: () => {
      let out = poly([[-36, 212], [36, 212], [50, 240], [52, 270], [-52, 270], [-50, 240]], '#ef6a5e', { c: 's2' });
      out += line('M-44 232H44', '#fff3dc', 6);
      out += poly([[-30, 232], [30, 232], [34, 258], [53, 264], [58, 308], [30, 314], [6, 312], [0, 298], [-6, 312], [-30, 314], [-58, 308], [-53, 264], [-34, 258]], '#6b4ab0', { c: 's2' });
      out += line('M-28 236L-36 214M28 236L36 214', '#6b4ab0', 10) + oval(-24, 238, 5, 5, '#ffd95a') + oval(24, 238, 5, 5, '#ffd95a');
      out += poly([[8, 270], [18, 268], [15, 296]], '#f4861f', { amp: 0.4 }) + line('M11 269l-6 -9M13 268v-11M15 269l7 -8', '#4f9d46', 3);
      return out + poly([[-2, 280], [28, 280], [24, 300], [2, 300]], '#8a66cc') + line('M4 286h18', '#c9b0f0', 2, 'stroke-dasharray="3 3"');
    },
    // A yellow bow with dots.
    scarf: () => poly([[-42, 214], [-18, 224], [0, 227], [18, 224], [42, 214], [30, 232], [0, 238], [-30, 232]], '#ffd23f', { c: 's2' })
      + poly([[-4, 236], [-34, 224], [-36, 256]], '#ffd23f', { c: 's2' }) + poly([[4, 236], [34, 224], [36, 256]], '#ffd23f', { c: 's2' })
      + oval(0, 237, 9, 9, '#f4a81f') + [[-26, 236], [-27, 248], [-16, 238], [26, 236], [27, 248], [16, 238]].map(([x, y]) => dot(x, y, 2.6, '#c94470')).join(''),
  },
  confetti: ['#ff9dbb', '#ffd23f', '#6b4ab0', '#74bd52', '#2f7fb8', '#ffffff'],
  particles: {
    motion: 'fall',
    count: 34,
    colors: ['#ff9dbb', '#ffc2d6', '#ffffff'],
    size: [4, 7],
    speed: [18, 36],
    sway: 28,
    shape: (h, r, colour) => h.poly([[0, -r], [r * 0.75, -r * 0.1], [r * 0.25, r], [0, r * 0.55], [-r * 0.25, r], [-r * 0.75, -r * 0.1]], colour, { amp: 0.3, c: '' }),
  },
  scene,
};
