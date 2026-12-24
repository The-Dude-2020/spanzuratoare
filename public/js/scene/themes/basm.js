import { poly, oval, rect, line, dot, group, mirror, ridge, sky, rnd, f } from '../paper.js';
import { cloud, CLOUD_BOX } from '../props.js';

const GOLD = '#ffcf4a';
const STONE = '#f7e8c6';
const SHADE = '#dcc59a';
const BARK = '#4a3040';

// A four-point star.
function sparkle(r, fill = '#fff6c8') {
  const k = r * 0.22;
  return dot(0, 0, r * 0.75, fill, 0.18) + poly([[0, -r], [k, -k], [r, 0], [k, k], [0, r], [-k, k], [-r, 0], [-k, -k]], fill, { amp: 0.2, c: '' });
}

// A tower with a pointed roof and a pennant. It stands on (x, y).
function tower(x, y, w, h, roof, flag) {
  let out = rect(x - w / 2, y - h, w, h, STONE, { c: 's2' }) + rect(x + w * 0.16, y - h, w * 0.34, h, SHADE, { c: '' });
  out += rect(x - w * 0.62, y - h - 6, w * 1.24, 9, SHADE);
  out += poly([[x - w * 0.72, y - h - 5], [x - w * 0.22, y - h - w * 0.8], [x, y - h - w * 1.55], [x + w * 0.22, y - h - w * 0.8], [x + w * 0.72, y - h - 5]], roof, { amp: 0.6, c: 's2' });
  const top = y - h - w * 1.55;
  out += line(`M${f(x)} ${f(top + 4)}v-18`, BARK, 2) + poly([[x, top - 14], [x + 19, top - 10], [x + 11, top - 6], [x + 17, top - 2], [x, top - 3]], flag, { amp: 0.3 });
  [0.72, 0.4].forEach((at) => {
    const wy = y - h * at;
    out += poly([[x - 4, wy + 8], [x - 4, wy - 3], [x, wy - 9], [x + 4, wy - 3], [x + 4, wy + 8]], '#ffb53a', { amp: 0.2, c: '' });
  });
  return out;
}

function castle(x, y, s) {
  let out = tower(-44, 0, 24, 84, '#c2453f', GOLD) + tower(46, 0, 24, 96, '#c2453f', '#3aa39a');
  out += tower(4, -30, 30, 112, '#2f7f8c', '#e0454f');
  out += rect(-40, -52, 82, 52, STONE, { c: 's2' });
  for (let a = -40; a < 40; a += 17) out += rect(a, -62, 10, 12, STONE);
  out += tower(-20, 0, 18, 78, '#2f7f8c', GOLD) + tower(24, 0, 18, 66, '#8a4a8c', GOLD);
  out += poly([[-10, 0], [-10, -22], [-5, -30], [2, -33], [9, -30], [14, -22], [14, 0]], BARK, { amp: 0.3 });
  out += line('M-4 0v-26M2 0v-30M8 0v-26', '#8a5a3a', 2);
  return group(x, y, s, out);
}

// A big old tree with a twisted trunk. flip = -1 mirrors it.
function oldTree(x, y, s, flip = 1, leaves = ['#1d5a5c', '#27706a', '#358573']) {
  let out = poly([[-46, 6], [-20, -18], [-10, -70], [-28, -120], [-14, -172], [-42, -206], [-72, -214], [-40, -222], [-6, -198], [2, -240], [16, -200], [52, -232], [64, -228], [28, -186], [18, -148], [36, -110], [16, -62], [22, -20], [50, 6], [12, -4], [-8, 4]], BARK, { amp: 1.6, step: 10, c: 's2' });
  out += line('M-6 -10Q10 -60 -10 -108T2 -180M10 -40Q24 -76 16 -100', 'rgba(20,8,20,.35)', 3);
  out += oval(2, -96, 6, 10, '#22131f', { c: '' });
  [[-60, -228, 52, 34, 0], [44, -248, 58, 38, 0], [-6, -266, 60, 42, 1], [-40, -258, 40, 30, 2], [22, -286, 40, 30, 2], [68, -224, 36, 26, 1]]
    .forEach(([a, b, rx, ry, c]) => {
      out += oval(a, b, rx, ry, leaves[c], { c: 's2', amp: 3.5, step: 8 });
      for (let i = 0; i < 7; i++) {
        const u = a + rnd(-0.7, 0.7) * rx;
        const v = b + rnd(-0.65, 0.5) * ry;
        out += poly([[u - 8, v], [u - 1, v - 5], [u + 8, v - 1], [u + 1, v + 4]], i % 3 ? '#4d9c7c' : '#8fc48a', { amp: 0.3, c: '' });
      }
    });
  [[-84, -212, 40], [-30, -232, 26], [58, -222, 34], [88, -232, 22]].forEach(([a, b, len]) => {
    out += line(`M${a} ${b}q-7 ${len / 2} 2 ${len}`, '#358573', 2.5) + dot(a + 2, b + len, 3.4, '#8fc48a');
  });
  return group(x, y, s, mirror(flip, out));
}

function mushroom(x, y, s, cap = '#d8433f', tilt = 0) {
  let out = poly([[-12, 2], [-9, -30], [-7, -50], [8, -50], [10, -28], [15, 2], [0, 6]], '#f6e6c4', { c: 's2' });
  out += poly([[-14, -34], [0, -28], [14, -35], [9, -42], [-9, -42]], '#e6cfa2', { amp: 0.3 });
  out += poly([[-48, -44], [-40, -68], [-22, -83], [2, -89], [26, -82], [42, -66], [49, -44], [24, -50], [0, -47], [-25, -51]], cap, { amp: 0.8, c: 's2' });
  [[-27, -62, 7], [-4, -76, 8], [22, -66, 9], [2, -58, 4.5], [36, -52, 4], [-38, -50, 3.5]].forEach(([a, b, r]) => {
    out += oval(a, b, r, r * 0.82, '#fff3d6', { c: '' });
  });
  return group(x, y, s, out, tilt);
}

function appleTree(x, y, s) {
  let out = poly([[-18, 2], [-7, -24], [-11, -66], [-36, -92], [-6, -78], [-2, -112], [8, -80], [36, -98], [12, -66], [8, -24], [20, 2], [0, -4]], '#8a5a30', { amp: 1, c: 's2' });
  out += oval(-36, -108, 40, 32, '#2f7a46', { c: 's2', amp: 2.4, step: 8 }) + oval(36, -112, 40, 33, '#2f7a46', { c: 's2', amp: 2.4, step: 8 })
    + oval(0, -134, 50, 40, '#3f9455', { c: 's2', amp: 2.4, step: 8 }) + oval(2, -102, 36, 24, '#52a862', { amp: 2, step: 8 });
  [[-46, -108], [-20, -136], [16, -150], [42, -122], [2, -116], [-24, -96], [30, -94]].forEach(([a, b]) => {
    out += dot(a, b, 15, '#ffe27a', 0.3) + oval(a, b, 8.5, 8.5, '#ffc21f') + dot(a - 2.5, b - 3, 2.4, '#fff6c8')
      + line(`M${a} ${b - 8}q1 -5 4 -6`, BARK, 1.6);
  });
  out += oval(-30, 0, 8, 8, '#ffc21f') + dot(-32, -3, 2, '#fff6c8');
  return group(x, y, s, out);
}

// One friendly head on a curved neck, from the ground at (0, 0) to the head at (hx, hy).
function neck(hx, hy, bend, look) {
  const at = (t) => {
    const u = 1 - t;
    return [2 * u * t * bend + t * t * hx, u * u * 0 + 2 * u * t * hy * 0.55 + t * t * hy];
  };
  const side = (t, k) => {
    const [x1, y1] = at(t - 0.02);
    const [x2, y2] = at(t + 0.02);
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const half = (21 - 8 * t) * k;
    const [x, y] = at(t);
    return [x - ((y2 - y1) / len) * half, y + ((x2 - x1) / len) * half];
  };
  const steps = Array.from({ length: 15 }, (_, i) => i / 14);
  let out = '';
  for (let i = 1; i < 8; i++) {
    const t = i / 8.5;
    out += poly([side(t - 0.06, -1), side(t, -1.75), side(t + 0.06, -1)], '#e8803c', { amp: 0.3 });
  }
  out += poly(steps.map((t) => side(t, -1)).concat(steps.map((t) => side(1 - t, 1))), '#4f9d4c', { amp: 0.5, c: 's2' });
  out += poly(steps.map((t) => side(t, 0.1)).concat(steps.map((t) => side(1 - t, 0.9))), '#f2d77a', { amp: 0.3, c: '' });
  for (let i = 1; i < 9; i++) out += line(`M${side(i / 9.5, 0.14).map(f)}L${side(i / 9.5, 0.86).map(f)}`, '#cfa94a', 2);

  let head = poly([[-18, -16], [-27, -42], [-8, -24]], GOLD) + poly([[18, -16], [27, -42], [8, -24]], GOLD);
  head += poly([[-24, -6], [-42, -16], [-37, 0], [-44, 10], [-24, 8]], '#e8803c') + poly([[24, -6], [42, -16], [37, 0], [44, 10], [24, 8]], '#e8803c');
  head += oval(0, -4, 29, 25, '#5cb057', { c: 's2' }) + oval(0, 13, 24, 16, '#7cc86a', { c: 's2' });
  head += dot(-8, 7, 2.6, '#24502a') + dot(8, 7, 2.6, '#24502a');
  [-11, 11].forEach((e) => {
    head += oval(e, -11, 10, 11, '#fff') + dot(e + look, -9, 5, '#22143a') + dot(e + look - 1.8, -11, 1.8, '#fff');
  });
  head += oval(-21, 7, 6, 4, '#f29a8a', { c: '' }) + oval(21, 7, 6, 4, '#f29a8a', { c: '' });
  head += line('M-13 17Q0 27 13 17', '#24502a', 3) + poly([[-8, 20], [-5, 27], [-2, 22]], '#fff', { amp: 0.1, c: '' });
  return out + group(hx, hy, 1, head, (hx / 110) * 18);
}

// The three-headed balaur. It looks over a hill that hides the foot of its necks.
function balaur() {
  let out = poly([[-70, 40], [-60, -18], [-26, -44], [28, -44], [62, -18], [72, 40]], '#3f8a44', { c: 's2' });
  out += neck(-56, -90, -4, 2) + neck(58, -102, 8, -2) + neck(2, -150, -26, 0);
  return out;
}

function hill(x, y, w, h, fill) {
  return poly([[x - w / 2, y + 60], [x - w * 0.38, y - h * 0.45], [x - w * 0.22, y - h * 0.86], [x, y - h], [x + w * 0.22, y - h * 0.85], [x + w * 0.38, y - h * 0.46], [x + w / 2, y + 60]], fill, { amp: 2, c: 's3' });
}

// The golden path, wide at the bottom, narrow at the far end.
function path(points, s) {
  const left = points.map(([x, y, w]) => [x - w * s, y]);
  const right = points.map(([x, y, w]) => [x + w * s, y]).reverse();
  let out = poly(points.map(([x, y, w]) => [x - w * s * 1.6, y]).concat(points.map(([x, y, w]) => [x + w * s * 1.6, y]).reverse()), '#ffe27a', { amp: 1, c: '', a: 'opacity=".25"' });
  out += poly(left.concat(right), '#f6d57c', { amp: 1.2, c: 's1' });
  points.slice(0, -1).forEach(([x, y, w], i) => {
    const [nx, ny, nw] = points[i + 1];
    for (let k = 0; k < 3; k++) {
      const t = (k + 0.5) / 3;
      const wide = (w + (nw - w) * t) * s;
      out += oval(x + (nx - x) * t + rnd(-0.55, 0.55) * wide, y + (ny - y) * t, wide * 0.26, wide * 0.09 + 1, '#fff0b8', { c: '' });
    }
  });
  return out;
}

function tuft(x, y, s, flower) {
  let out = poly([[-18, 2], [-14, -16], [-8, -4], [-2, -24], [4, -5], [11, -18], [16, 2]], '#3d7a4a', { amp: 0.5 });
  if (flower) {
    for (let i = 0; i < 5; i++) out += oval(-2 + Math.cos(i * 1.257) * 6, -26 + Math.sin(i * 1.257) * 6, 4.5, 4.5, flower, { c: '' });
    out += dot(-2, -26, 3.2, GOLD);
  }
  return group(x, y, s, out);
}

function scene(ctx) {
  const { W, H, s, cx, oy, gy, hz, narrow, keepIn, sprite } = ctx;
  let back = sky(W, H, [[0, '#1c3f66'], [0.38, '#3f7f93'], [0.66, '#e9a579'], [0.86, '#ffdc8c']]);
  for (let i = 0; i < 40; i++) back += dot(rnd(0, W), rnd(0, hz * 0.32), rnd(0.7, 1.7), '#fff6c8', rnd(0.4, 1));
  // The evening sun sets behind the man.
  const sy = hz - 118 * s;
  back += dot(cx, sy, 210 * s, '#ffe9a0', 0.14) + dot(cx, sy, 168 * s, '#ffe9a0', 0.2) + oval(cx, sy, 128 * s, 128 * s, '#ffe08a', { c: '', amp: 1 });

  // A fairy-tale moon: a thin crescent with a gentle face in profile.
  const [mx, my, mr] = narrow ? [W - 30, oy + 22 * s, 20] : [cx + 188 * s, oy + 8 * s, 27 * s];
  back += dot(mx, my, mr * 1.5, '#fff6c8', 0.12);
  back += poly(Array.from({ length: 15 }, (_, i) => {
    const a = -1.75 + (i / 14) * 3.9;
    return [mx + Math.cos(a) * mr, my + Math.sin(a) * mr];
  }).concat(Array.from({ length: 11 }, (_, i) => {
    const a = 1.9 - (i / 10) * 3.4;
    return [mx - mr * 0.28 + Math.cos(a) * mr * 0.76, my - mr * 0.06 + Math.sin(a) * mr * 0.8];
  })), '#fff1b8', { amp: 0.4, c: 's2' });

  const stars = narrow
    ? [[W * 0.07, oy + 62 * s, 8], [W - 26, oy + 110 * s, 6]]
    : [[cx - 270 * s, oy + 50 * s, 13], [cx + 196 * s, oy + 66 * s, 10], [cx + 120 * s, oy + 4 * s, 7]];
  stars.forEach(([x, y, r], i) => sprite({ x, y, box: [-r, -r, r * 2, r * 2], markup: sparkle(r), motion: { pulse: [0.7, 2.2 + i * 0.9] } }));
  const clouds = narrow ? [[W * 0.1, hz - 228 * s, 0.6]] : [[cx - 228 * s, oy + 106 * s, 0.9], [W * 0.6, oy + 90 * s, 0.75]];
  clouds.forEach(([x, y, size], i) => sprite({ x, y, scale: size, box: CLOUD_BOX, markup: cloud('#f7b7a0'), motion: { driftX: [24, 40 + i * 12] } }));

  back += ridge(W, H, [hz - 118, hz - 160, hz - 96, hz - 130, hz - 90, hz - 150, hz - 110], '#8d6f9c');
  // Where the castle hill, the balaur and its hill stand.
  const far = narrow
    ? { castle: [W - 40, hz - 118 * s, 0.56], beast: [W - 50, hz - 12 * s, 0.57 * s], cover: [W - 44, hz + 8, 170 * s, 46 * s] }
    : { castle: [cx + 186 * s, hz - 150 * s, 0.95 * s], beast: [cx - 261 * s, hz - 82 * s, 0.73 * s], cover: [cx - 270 * s, hz - 6, 300 * s, 96 * s] };
  const [kx, ky, ks] = far.castle;
  back += hill(kx, hz, ks * 250, hz - ky, '#4d6f7a') + hill(kx + ks * 40, hz, ks * 190, (hz - ky) * 0.62, '#426a68');
  back += castle(kx, ky + 6 * ks, ks);
  if (!narrow) back += hill(W * 0.93, hz, 320, 190, '#4d6f7a') + castle(W * 0.93, hz - 184, 0.5);
  // A line of dark firs on the middle hills.
  back += ridge(W, H, [hz - 54, hz - 74, hz - 46, hz - 66, hz - 40, hz - 70, hz - 52], '#356660');
  const [bx, by, bs] = far.beast;
  sprite({ x: bx, y: by, scale: bs, box: [-125, -200, 250, 250], markup: balaur(), motion: { bobY: [6 * bs + 2, 4.6] } });

  let front = hill(...far.cover, '#2c5a50');
  front += ridge(W, H, [hz - 14, hz - 30, hz - 10, hz - 24, hz - 8, hz - 28, hz - 16], '#2c5a50');
  if (narrow) {
    front += oldTree(-14, hz + 4, 0.56) + oldTree(W + 16, hz + 6, 0.4, -1);
  } else {
    front += oldTree(cx - 372 * s, hz + 12, 1.3 * s);
    front += oldTree(cx + 96 * s, hz - 2, 0.55 * s, 1, ['#24605c', '#2f766a', '#3f8a72']);
    front += oldTree(W * 0.66, hz, 0.9) + oldTree(W * 0.98, hz + 6, 1.4, -1) + oldTree(W * 0.83, hz - 6, 0.8, -1);
  }
  front += ridge(W, H, [gy - 50 * s, gy - 38 * s, gy - 46 * s, gy - 34 * s, gy - 48 * s], '#4f8a50');
  const way = narrow
    ? [[cx - 14, gy + 110, 62], [cx + 24, gy + 22 * s, 32], [cx + 122 * s, gy - 8 * s, 18], [W - 44, gy - 30 * s, 10], [W - 58, hz - 4, 5]]
    : [[cx - 20 * s, gy + 70 * s, 72], [cx + 70 * s, gy + 4 * s, 34], [cx + 150 * s, gy - 22 * s, 20], [cx + 112 * s, gy - 44 * s, 11], [cx + 165 * s, hz - 24 * s, 5]];
  front += path(way, s);
  if (narrow) {
    front += appleTree(cx - 105 * s, gy - 20 * s, 0.4) + mushroom(W - 34, gy + 2, 0.62 * s, '#d8433f', 6)
      + mushroom(cx - 128 * s, gy + 8 * s, 0.45 * s, '#8a4a8c', -8) + mushroom(18, gy + 4, 0.55, '#e06a2c', -5);
  } else {
    front += appleTree(keepIn(cx + 222 * s, 60 * s), gy - 14 * s, 0.86 * s);
    front += mushroom(keepIn(cx + 170 * s, 34 * s), gy + 16 * s, 0.7 * s, '#d8433f', 7) + mushroom(cx + 138 * s, gy + 14 * s, 0.4 * s, '#e06a2c', -10);
    front += mushroom(keepIn(cx - 290 * s, 56 * s), gy + 2 * s, 1.15 * s, '#d8433f', -7) + mushroom(cx - 246 * s, gy + 14 * s, 0.6 * s, '#e06a2c', 8);
    front += mushroom(cx - 108 * s, gy - 8 * s, 0.55 * s, '#8a4a8c', -7) + mushroom(W * 0.66, gy + 14, 1.4, '#8a4a8c', -4) + mushroom(W * 0.95, gy + 6, 1.7, '#d8433f', 6);
  }
  const flowers = ['#f5a3c0', '#fff3d6', '', '#b79cf0', ''];
  for (let i = 0, n = narrow ? 8 : 16; i < n; i++) {
    front += tuft((W * (i + rnd(0.2, 0.8))) / n, gy + rnd(24, 46) * s, s * rnd(0.55, 0.85), flowers[i % flowers.length]);
  }
  front += ridge(W, H, [gy + 50 * s, gy + 62 * s, gy + 46 * s, gy + 60 * s], '#35683f');
  return [back, front];
}

function firefly(h, r, colour) {
  return h.dot(0, 0, r * 3.2, colour, 0.22) + h.dot(0, 0, r * 1.7, colour, 0.4) + h.dot(0, 0, r, '#fffbe0');
}

// A small red and black stitch motif, repeated as a border.
function stitches(x, y) {
  return poly([[x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]], '#c0302f', { amp: 0.15, c: '' })
    + dot(x, y, 2.1, '#22143a') + dot(x + 8.5, y - 4, 1.4, '#22143a') + dot(x + 8.5, y + 4, 1.4, '#22143a');
}

export default {
  id: 'basm',
  name: 'Basm',
  palette: {
    '--ink': '#1f2f4a',
    '--card': '#fbf0d2',
    '--key': '#fffbf0',
    '--key-text': '#1f2f4a',
    '--key-hit': '#2f7a36',
    '--key-miss': '#dccb9c',
    '--accent': '#1f6673',
    '--accent-text': '#fff6d8',
    '--title': '#ffd866',
    '--title-outline': '#14294a',
  },
  confetti: [GOLD, '#e0454f', '#3aa39a', '#8a4a8c', '#fff3d6', '#52a862'],
  gallows: {
    wood: '#8d6038',
    dark: '#6a4428',
    decor: () => {
      const leaf = (x, y, turn, fill) => group(x, y, 1, poly([[-11, 0], [-4, -7], [5, -6], [12, 0], [4, 6], [-4, 6]], fill, { amp: 0.4 }) + line('M-9 0H9', 'rgba(20,60,30,.5)', 1.2), turn);
      // A vine with golden flowers climbs the post and runs along the beam.
      let out = line('M-200 440Q-160 400 -190 350T-180 260T-192 170T-178 80T-196 0Q-190 -34 -150 -30T-80 -36T-10 -30T40 -34', '#3f7a3a', 4);
      [[-178, 408, -30], [-196, 352, 200], [-172, 306, 20], [-193, 254, 160], [-174, 200, -20], [-197, 148, 190], [-171, 98, 30], [-198, 44, 160], [-166, -34, -20], [-132, -28, 30], [-96, -40, -25], [-52, -30, 25], [-20, -38, -20], [24, -28, 30]]
        .forEach(([x, y, turn], i) => { out += leaf(x, y, turn, i % 2 ? '#52a862' : '#3f9455'); });
      [[-183, 378], [-182, 232], [-183, 118], [-188, 12], [-114, -34], [4, -33]].forEach(([x, y]) => {
        for (let i = 0; i < 5; i++) out += oval(x + Math.cos(i * 1.257) * 6.5, y + Math.sin(i * 1.257) * 6.5, 5, 5, '#fff3d6', { c: '' });
        out += dot(x, y, 4.2, GOLD);
      });
      return out + mushroom(-214, 456, 0.56, '#d8433f', -8) + mushroom(-148, 462, 0.7, '#e06a2c', 9) + mushroom(-126, 458, 0.36);
    },
  },
  man: {
    skin: '#f7cfa6',
    sleeve: '#fbf3df',
    sleeveStripe: '#c0302f',
    mitten: '#a8642e',
    cuff: '#c0302f',
    leg: '#f1e4c4',
    legStripe: '#c9b48a',
    boot: '#7a3a24',
    bootTrim: GOLD,
    harness: { strap: '#6b3a22', back: '#4c2815', stitch: '#ffdf8a', buckle: GOLD },
    // A small golden crown on a red velvet cap with a fur brim, and a feather.
    hat: () => {
      let out = poly([[44, 96], [56, 66], [76, 50], [98, 46], [90, 56], [94, 62], [80, 68], [82, 76], [68, 80], [62, 98]], '#3aa39a', { c: 's2' })
        + line('M54 96Q66 68 92 51', '#e8fff8', 2);
      out += poly([[-64, 122], [-60, 100], [-40, 84], [0, 76], [40, 84], [60, 100], [64, 122], [0, 112]], '#b7303a', { c: 's2' });
      out += poly([[-44, 100], [-46, 62], [-28, 80], [-18, 54], [-4, 78], [0, 46], [4, 78], [18, 54], [28, 80], [46, 62], [44, 100], [0, 94]], GOLD, { amp: 0.4, c: 's2' });
      [[-46, 60], [-18, 52], [0, 44], [18, 52], [46, 60]].forEach(([x, y]) => { out += oval(x, y, 4.5, 4.5, '#fff3d6'); });
      out += oval(0, 87, 7, 8, '#e0454f') + oval(-24, 90, 4.5, 4.5, '#3aa39a') + oval(24, 90, 4.5, 4.5, '#3aa39a');
      // The fur brim, in one piece with a ragged edge.
      out += poly([[-74, 128], [-77, 114], [-66, 103], [-52, 106], [-38, 97], [-22, 102], [-8, 95], [8, 101], [22, 95], [38, 101], [52, 98], [66, 104], [77, 115], [74, 128], [58, 122], [38, 119], [0, 116], [-38, 119], [-58, 122]], '#4a2c22', { amp: 2, step: 6, c: 's2' });
      for (let x = -60; x <= 60; x += 15) out += line(`M${x} ${Math.round(106 + (x * x) / 560)}l3 7`, '#8a5a40', 2.4);
      return out;
    },
    // A red cloak behind an embroidered shirt, with a wide leather belt below the strap.
    torso: () => {
      let out = poly([[-40, 214], [40, 214], [58, 240], [78, 326], [54, 318], [40, 330], [0, 316], [-40, 330], [-54, 318], [-78, 326], [-58, 240]], '#b7303a', { c: 's2' });
      out += poly([[-36, 212], [36, 212], [47, 240], [56, 310], [30, 317], [0, 312], [-30, 317], [-56, 310], [-47, 240]], '#fbf3df', { c: 's2' });
      out += line('M-12 222V248M12 222V248', '#c0302f', 3, 'stroke-dasharray="5 3"');
      for (let x = -36; x <= 36; x += 18) out += stitches(x, 303);
      out += rect(-51, 270, 102, 23, '#7a3a24') + line('M-49 274H49M-49 289H49', '#ffdf8a', 1.6, 'stroke-dasharray="4 3"');
      [-32, 32].forEach((x) => { out += poly([[x, 274], [x + 8, 281.5], [x, 289], [x - 8, 281.5]], GOLD, { amp: 0.2 }); });
      return out + oval(0, 281.5, 15, 13, GOLD) + oval(0, 281.5, 7, 6, '#1f6673');
    },
    scarf: () => {
      let out = poly([[-40, 213], [-22, 221], [0, 224], [22, 221], [40, 213], [39, 231], [20, 238], [0, 241], [-20, 238], [-39, 231]], '#c0302f', { c: 's2' });
      for (let x = -24; x <= 24; x += 12) out += dot(x, 231 - (x * x) / 260, 2.6, GOLD);
      return out + oval(-39, 222, 8, 8, GOLD) + oval(39, 222, 8, 8, GOLD) + dot(-39, 222, 3, '#c0302f') + dot(39, 222, 3, '#c0302f');
    },
  },
  particles: { motion: 'float', count: 30, colors: ['#f4ff9a', '#fff0a0'], size: [1.6, 3], speed: [8, 18], sway: 26, shape: firefly },
  scene,
};
