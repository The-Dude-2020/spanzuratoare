import { poly, oval, rect, line, dot, group, ridge, sky, rnd, f } from '../paper.js';

const INK = '#1d2638';
const WATER = '#5f8fa6';

// One scalloped outline, so the puffs cast no seams on each other.
function puff(w, hh, bumps, fill, o) {
  const pts = Array.from({ length: bumps * 9 }, (_, i) => {
    const a = (i / (bumps * 9)) * 6.2832;
    const r = 1 + 0.2 * Math.abs(Math.sin((a * bumps) / 2));
    return [w * r * Math.cos(a), hh * r * Math.sin(a) * (Math.sin(a) > 0 ? 0.72 : 1.1)];
  });
  return poly(pts, fill, { amp: 0.8, step: 9, c: 's2', ...o });
}

// A grumpy cloud frowns. A puffed cloud blows the wind out.
function faceCloud(mood, top, base) {
  let out = puff(92, 40, 10, top) + group(-6, 8, 1, puff(74, 29, 8, base));
  const eye = (x) => oval(x, 2, 10, 11, '#fff') + oval(x + (mood === 'puffed' ? -4 : 0), 4, 4.5, 5, INK, { c: '' }) + dot(x - 2, 1, 1.6, '#fff');
  out += eye(-18) + eye(18);
  if (mood === 'grumpy') {
    out += line('M-34 -18L-8 -6M34 -18L8 -6', INK, 6) + line('M-15 27Q0 15 15 27', INK, 5);
  } else {
    out += line('M-31 -13Q-20 -20 -9 -13M9 -13Q20 -20 31 -13', INK, 4);
    out += oval(-30, 17, 13, 11, '#c9d4e6') + oval(30, 17, 13, 11, '#c9d4e6') + oval(-2, 23, 8, 9, INK) + oval(-2, 24, 4, 5, '#8fa0bd', { c: '' });
    out += line('M-52 30Q-78 32 -92 24M-48 42Q-72 52 -96 46Q-104 42 -98 37', '#dfe8f5', 4, 'opacity=".85"');
  }
  return out;
}

function bolt() {
  return poly([[-4, -62], [32, -62], [10, -18], [30, -18], [-20, 62], [-6, 6], [-26, 6]], '#ffd52e', { amp: 0.7, c: 's2' })
    + poly([[2, -54], [20, -54], [0, -14], [8, -12], [-10, 18], [2, -6], [-14, -6]], '#fff2a0', { amp: 0.3, c: '' });
}

// The umbrella, blown inside out: the canopy opens upwards like a cup.
function umbrella() {
  let out = line('M0 -4V52Q0 66 -12 64Q-20 62 -19 54', '#5a3a2c', 6);
  out += line('M0 6L-62 -40M0 6L-30 -52M0 6L30 -52M0 6L62 -40M0 6V-48', '#4b4650', 3);
  out += poly([[-64, -42], [-34, -28], [-30, -54], [0, -34], [30, -54], [34, -28], [64, -42], [42, -4], [18, 8], [0, 12], [-18, 8], [-42, -4]], '#d8434f', { c: 's2', amp: 0.6 });
  out += poly([[-30, -54], [0, -34], [30, -54], [14, 7], [0, 12], [-14, 7]], '#f2eee2', { amp: 0.5 });
  return out + [[-62, -40], [-30, -52], [30, -52], [62, -40]].map(([x, y]) => dot(x, y, 3.5, '#4b4650')).join('');
}

const wash = {
  shirt: () => poly([[-14, 0], [14, 0], [27, 12], [20, 21], [13, 16], [14, 42], [-14, 42], [-13, 16], [-20, 21], [-27, 12]], '#e0525c') + line('M-6 1Q0 9 6 1', '#a82f40', 3),
  sock: () => poly([[-8, 0], [8, 0], [8, 24], [22, 30], [20, 40], [4, 40], [-8, 30]], '#f2eee2') + rect(-8, 4, 16, 5, '#4f8fc0', { c: '' }) + rect(-8, 13, 16, 5, '#4f8fc0', { c: '' }),
  towel: () => rect(-17, 0, 34, 44, '#63b59a') + rect(-17, 30, 34, 5, '#f2eee2', { c: '' }) + line('M-12 45v6M-4 45v6M4 45v6M12 45v6', '#63b59a', 2.5),
};
const peg = (x) => rect(x - 3, -6, 6, 12, '#d9a862');

function house(x, y, s) {
  let out = rect(-52, -70, 104, 72, '#e3c9a0', { c: 's2' }) + poly([[-58, -64], [0, -120], [58, -64]], '#e3c9a0');
  out += poly([[-72, -62], [-2, -130], [72, -62], [62, -54], [-2, -112], [-62, -54]], '#a8463c', { c: 's2' });
  [[-34, -48], [16, -48]].forEach(([a, b]) => {
    out += rect(a - 3, b - 3, 26, 26, '#7a5138') + rect(a, b, 20, 20, '#ffd36a', { c: '' }) + line(`M${a + 10} ${b}v20M${a} ${b + 10}h20`, '#7a5138', 2);
  });
  out += rect(-10, -36, 20, 38, '#3f6f8a') + dot(5, -17, 2.5, '#ffd36a');
  out += line('M26 -103L42 -168', INK, 4);
  return group(x, y, s, out);
}

// The rooster vane on the roof. It rocks in the wind.
function vane() {
  return line('M-26 4L26 -6', INK, 4) + poly([[24, -13], [40, -9], [27, 2]], INK) + poly([[-24, -5], [-40, -4], [-33, 3], [-40, 12], [-22, 7]], INK)
    + poly([[-12, -2], [-16, -22], [-7, -16], [-4, -10], [6, -11], [8, -22], [14, -24], [20, -18], [14, -15], [13, -5], [6, 0], [-4, 1]], '#d8434f', { amp: 0.4, step: 6 })
    + dot(13, -20, 1.6, '#fff');
}

// A cow that rides out the flood in a wash tub.
function cow(x, y, s) {
  let out = line('M38 -34q20 -4 18 -24', '#f2eee2', 6) + oval(57, -61, 6, 8, '#2b2b38');
  out += oval(6, -34, 40, 26, '#f2eee2', { c: 's2' }) + oval(18, -44, 15, 11, '#2b2b38', { c: '' }) + oval(-4, -26, 9, 9, '#2b2b38', { c: '' });
  out += poly([[-36, -80], [-46, -96], [-28, -86]], '#e8c48a') + poly([[-12, -86], [4, -96], [-4, -80]], '#e8c48a');
  out += oval(-46, -70, 13, 7, '#f2eee2') + oval(6, -70, 13, 7, '#2b2b38');
  out += oval(-20, -62, 23, 27, '#f2eee2', { c: 's2' }) + oval(-10, -76, 9, 9, '#2b2b38', { c: '' });
  out += oval(-28, -68, 6, 7, '#fff') + oval(-12, -68, 6, 7, '#fff') + dot(-28, -67, 3, INK) + dot(-12, -67, 3, INK);
  out += oval(-20, -45, 18, 12, '#f4a8b0') + dot(-26, -46, 2.6, '#a85a68') + dot(-14, -46, 2.6, '#a85a68');
  out += poly([[-56, -30], [56, -30], [44, 6], [-44, 6]], '#b9773f', { c: 's2' }) + line('M-52 -20H52M-47 -6H47', '#5f6675', 4);
  out += line('M-30 -28L-26 4M0 -28V4M30 -28L26 4', 'rgba(60,30,10,.3)', 2);
  return group(x, y, s, out + line('M-66 4q12 -9 24 0t24 0t24 0t24 0t24 0t20 0', '#cfe6ee', 4));
}

function duck(x, y, s) {
  let out = oval(0, -16, 27, 17, '#ffd23f', { c: 's2' }) + poly([[18, -24], [36, -32], [27, -12]], '#ffd23f') + oval(-14, -38, 16, 15, '#ffd23f');
  out += poly([[-27, -40], [-43, -35], [-27, -31]], '#f4861f', { amp: 0.2 }) + dot(-18, -42, 2.8, INK) + poly([[-6, -22], [18, -22], [10, -7], [-2, -10]], '#f0b21f');
  return group(x, y, s, out + line('M-36 -1q10 -7 20 0t20 0t20 0t16 0', '#cfe6ee', 4));
}

function puddle(x, y, w) {
  return oval(x, y, w, w * 0.17, '#88bcd0') + oval(x - w * 0.2, y - w * 0.03, w * 0.5, w * 0.07, '#bfe0ea', { c: '' })
    + line(`M${f(x + w * 0.1)} ${f(y + w * 0.05)}q${f(w * 0.3)} ${f(w * 0.04)} ${f(w * 0.56)} ${f(-w * 0.06)}`, '#e6f5f8', 2.5);
}

function ring(w) {
  return `<ellipse cx="0" cy="0" rx="${f(w)}" ry="${f(w * 0.24)}" fill="none" stroke="#e6f5f8" stroke-width="2.5"/>`
    + `<ellipse cx="0" cy="0" rx="${f(w * 0.45)}" ry="${f(w * 0.11)}" fill="none" stroke="#e6f5f8" stroke-width="2"/>`
    + line('M-4 -8l-4 -7M4 -8l4 -7M0 -9v-9', '#e6f5f8', 2.5);
}

function scene(ctx) {
  const { W, H, s, cx, oy, gy, hz, narrow, keepIn, sprite } = ctx;
  const back = sky(W, H, [[0, '#283350'], [0.4, '#47597a'], [0.72, '#8ea6b4'], [0.9, '#d8ddc4']]);
  const bank = (y, fill, n, k) => Array.from({ length: n }, (_, i) => group((W * (i + 0.5)) / n + rnd(-20, 20), y + rnd(-12, 12), k * rnd(0.85, 1.15), puff(W / n / 1.7 / k, 36, 8, fill))).join('');
  let sheets = back + bank(narrow ? 76 : 34, '#56678a', narrow ? 3 : 7, narrow ? 0.9 : 1.1) + bank(narrow ? 34 : -4, '#323e5c', narrow ? 3 : 6, narrow ? 1 : 1.2);

  // The bolt hangs behind the cloud that throws it.
  const boltAt = narrow ? [W - 30, H * 0.25, 0.7] : [cx + 204 * s, oy + 120 * s, 1.05 * s];
  sprite({ x: boltAt[0], y: boltAt[1], scale: boltAt[2], box: [-32, -68, 70, 136], markup: bolt(), motion: { pulse: [0.22, 5.2] } });
  const clouds = narrow
    ? [[W - 34, H * 0.16, 0.62, 'grumpy'], [30, H * 0.27, 0.58, 'puffed']]
    : [[cx + 196 * s, oy + 40 * s, 0.82 * s, 'grumpy'], [cx - 278 * s, oy + 108 * s, 0.74 * s, 'puffed'], [W * 0.98, 70, 0.95, 'grumpy']];
  clouds.forEach(([x, y, k, mood], i) => sprite({
    x, y, scale: k, box: [-118, -64, 236, 126],
    markup: faceCloud(mood, mood === 'grumpy' ? '#6c7896' : '#9aa9c4', mood === 'grumpy' ? '#8a95b0' : '#bac6da'),
    motion: { driftX: [14 + i * 3, 13 + i * 4], bobY: [5, 6 + i] },
  }));

  let front = ridge(W, H, [hz - 130, hz - 175, hz - 110, hz - 150, hz - 100, hz - 168, hz - 125], '#6f8f8a');
  front += ridge(W, H, [hz - 82, hz - 62, hz - 108, hz - 70, hz - 92, hz - 58, hz - 86], '#56806a');
  // The flooded meadow.
  front += ridge(W, H, [hz - 46, hz - 52, hz - 44, hz - 54, hz - 46, hz - 50, hz - 45], WATER);
  for (let i = 0, n = narrow ? 12 : 34; i < n; i++) {
    front += line(`M${f(rnd(0, W))} ${f(hz - rnd(6, 36))}q9 -5 18 0t18 0`, '#a9d0dc', 2.5);
  }

  front += ridge(W, H, [gy - 40 * s, gy - 30 * s, gy - 44 * s, gy - 28 * s, gy - 38 * s], '#4f7a4c');
  // The house stands on the far bank. The cow floats below it.
  const hx = narrow ? W - 40 : cx + 196 * s;
  const hy = narrow ? hz - 46 : hz - 56 * s;
  const hk = narrow ? 0.48 : 0.68 * s;
  front += house(hx, hy, hk);
  sprite({ x: hx + 42 * hk, y: hy - 170 * hk, scale: hk * 1.15, box: [-44, -28, 90, 44], markup: vane(), above: true, motion: { sway: [11, 2.7] } });
  if (!narrow) front += house(W * 0.94, gy - 34, 0.9) + house(W * 0.66, gy - 46, 0.62);
  sprite({
    x: narrow ? W - 58 : cx + 170 * s, y: narrow ? hz - 6 : hz + 2 * s, scale: narrow ? 0.6 : 0.86 * s,
    box: [-72, -100, 144, 112], markup: cow(0, 0, 1), above: true, motion: { bobY: [3, 3.4], sway: [3, 5] },
  });

  // Laundry on a line between two forked props. The wind lifts each piece.
  const lx = narrow ? 8 : keepIn(cx - 310 * s, 14);
  const rx = narrow ? cx - 70 * s : cx - 98 * s;
  const ly = gy - (narrow ? 118 * s : 152 * s);
  const prop = (x) => line(`M${f(x)} ${f(gy - 6 * s)}L${f(x)} ${f(ly + 10 * s)}l${f(-9 * s)} ${f(-18 * s)}M${f(x)} ${f(ly + 10 * s)}l${f(9 * s)} ${f(-18 * s)}`, '#8a5a3a', 6 * s);
  front += prop(lx) + prop(rx) + line(`M${f(lx)} ${f(ly)}Q${f((lx + rx) / 2)} ${f(ly + 30 * s)} ${f(rx)} ${f(ly)}`, '#e8e2d0', 2.2);
  // On a phone, one piece hangs on each side of the post.
  const post = (cx - 186 * s - lx) / (rx - lx);
  const hung = narrow ? [['shirt', post - 0.24], ['towel', post + 0.24]] : [['shirt', 0.22], ['sock', 0.52], ['towel', 0.8]];
  hung.forEach(([name, t], i) => {
    const k = (narrow ? 0.85 : 0.98) * s;
    sprite({
      x: lx + (rx - lx) * t, y: ly + 60 * s * t * (1 - t), scale: k, box: [-36, -10, 76, 66],
      markup: wash[name]() + peg(-9) + peg(9), above: true, motion: { sway: [13, 1.9 + i * 0.35] },
    });
  });

  front += puddle(cx - 40 * s, gy + 8 * s, 118 * s) + puddle(keepIn(cx + 150 * s, 50 * s), gy + 24 * s, 56 * s);
  if (!narrow) front += puddle(W * 0.73, gy + 6, 130) + duck(W * 0.73, gy + 6, 1.1) + puddle(W * 0.9, gy + 24, 74);
  front += ridge(W, H, [gy + 36 * s, gy + 50 * s, gy + 32 * s, gy + 46 * s], '#3d6340');
  for (let i = 0, n = narrow ? 9 : 26; i < n; i++) {
    const x = (W * (i + rnd(0.2, 0.8))) / n;
    front += line(`M${f(x)} ${f(gy + 54 * s)}q4 -12 16 -18M${f(x)} ${f(gy + 54 * s)}q8 -6 22 -6`, '#6a9a58', 3.5);
  }
  sprite({ x: cx - 40 * s, y: gy + 8 * s, scale: s, box: [-70, -26, 140, 46], markup: ring(58), above: true, motion: { pulse: [1, 1.7] } });
  if (!narrow) sprite({ x: W * 0.9, y: gy + 24, box: [-52, -24, 104, 42], markup: ring(44), above: true, motion: { pulse: [1, 2.3] } });

  const flying = narrow ? [34, H * 0.37, 0.46] : [keepIn(cx - 262 * s, 56 * s), oy + 232 * s, 0.74 * s];
  sprite({ x: flying[0], y: flying[1], scale: flying[2], box: [-70, -62, 140, 134], markup: group(0, 0, 1, umbrella(), 24), above: true, motion: { driftX: [18, 7], bobY: [14, 3.3], sway: [16, 4.1] } });
  return [sheets, front];
}

// Rain keeps one slant. The engine turns every particle by its next random number,
// so this reads that number in advance and turns the drop back.
function raindrop(h, r, colour) {
  const next = (Math.round(h.rnd() * 2147483647) * 16807) % 2147483647;
  const turn = (360 * next) / 2147483647;
  return `<g transform="rotate(${f(-turn)})">${h.line(`M0 0l${f(-r * 1.2)} ${f(r * 5)}`, colour, f(r * 0.55), 'opacity=".62"')}</g>`;
}

export default {
  id: 'furtuna',
  name: 'Ruperea de nori',
  palette: {
    '--ink': '#1f2a3a',
    '--card': '#f3f1e6',
    '--key': '#ffffff',
    '--key-text': '#1f2a3a',
    '--key-hit': '#2f7a36',
    '--key-miss': '#cfd0c4',
    '--accent': '#f2c21b',
    '--accent-text': '#1f2a3a',
    '--title': '#ffd52e',
    '--title-outline': '#1c2636',
  },
  gallows: {
    wood: '#96704c',
    dark: '#745436',
    // Wet highlights, drips from the beam and a puddle at the foot.
    decor: () => line('M-214 -29H36M-196 -20v150', 'rgba(220,242,255,.5)', 3)
      + [[-206, 0], [-142, 0], [-70, 1], [30, 2]].map(([x, y]) => poly([[x, y], [x + 4.5, y + 10], [x, y + 15], [x - 4.5, y + 10]], '#a9dcf2', { amp: 0.2, step: 5 })).join('')
      + puddle(-186, 456, 56),
  },
  man: {
    skin: '#f7cfa6',
    sleeve: '#ffcf1f',
    mitten: '#2f8f98',
    cuff: '#e0a806',
    leg: '#31456e',
    boot: '#d8383f',
    bootTrim: '#ff7a70',
    harness: { strap: '#5a4636', stitch: '#e8d9b0', buckle: '#cfd6de' },
    // A sou'wester: round crown, brim up at the front and long at the sides.
    hat: () => poly([[-56, 112], [-50, 84], [-30, 68], [0, 62], [30, 68], [50, 84], [56, 112]], '#ffcf1f', { c: 's2' })
      + line('M0 64V106M-30 72Q-40 88 -40 106M30 72Q40 88 40 106', '#d99f06', 2.5)
      + poly([[-96, 146], [-80, 118], [-56, 102], [0, 96], [56, 102], [80, 118], [96, 146], [78, 144], [62, 126], [36, 117], [0, 114], [-36, 117], [-62, 126], [-78, 144]], '#ffcf1f', { c: 's2' })
      + line('M-66 116Q0 96 66 116', '#d99f06', 4) + dot(-30, 82, 5, '#fff6c0'),
    torso: () => {
      let out = poly([[-36, 212], [36, 212], [52, 240], [62, 310], [30, 316], [0, 312], [-30, 316], [-62, 310], [-52, 240]], '#ffcf1f', { c: 's2' });
      out += line('M0 222V311', '#c58f04', 3) + line('M-40 244Q-46 275 -50 300', '#fff3a8', 4);
      [232, 280, 298].forEach((y) => { out += line(`M-12 ${y}H6`, '#31456e', 3) + oval(9, y, 5.5, 4, '#31456e'); });
      return out + poly([[-48, 276], [-18, 278], [-20, 298], [-46, 296]], '#f0ba0c') + poly([[48, 276], [18, 278], [20, 298], [46, 296]], '#f0ba0c')
        + rect(-49, 273, 32, 7, '#e0a806') + rect(17, 273, 32, 7, '#e0a806');
    },
    scarf: () => poly([[-48, 212], [-20, 223], [0, 228], [20, 223], [48, 212], [52, 232], [30, 250], [6, 234], [0, 241], [-6, 234], [-30, 250], [-52, 232]], '#f0ba0c', { c: 's2' })
      + line('M-44 221Q-24 232 -6 232M44 221Q24 232 6 232', '#c58f04', 2.5) + oval(0, 232, 5, 5, '#31456e'),
  },
  confetti: ['#ffcf1f', '#d8383f', '#2f8f98', '#88bcd0', '#ffffff'],
  particles: { motion: 'fall', count: 110, colors: ['#e2f1fb', '#bcdcf0'], size: [2.4, 4], speed: [330, 460], sway: 3, shape: raindrop },
  scene,
};
