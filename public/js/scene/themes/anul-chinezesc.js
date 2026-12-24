import { poly, oval, rect, line, dot, group, mirror, ridge, sky, rnd, f } from '../paper.js';

const GOLD = '#f7c24a';
const CREAM = '#ffe9b0';
const RED = '#d42a2f';
const DARK_RED = '#8f1726';
const TILE = '#2f3f5c';
const WOOD = '#4a1c26';

// A round paper lantern that hangs from (0, 0).
function lantern(cord = 14, glow = true) {
  const y = cord + 26;
  let out = line(`M0 0V${cord}`, '#3a0c16', 2.5);
  if (glow) out += dot(0, y, 42, '#ffb23e', 0.16) + dot(0, y, 31, '#ffd470', 0.2);
  out += rect(-10, cord, 20, 8, GOLD) + oval(0, y, 24, 20, '#e8362f', { c: 's2' });
  out += oval(0, y, 13, 20, '#f4552f', { c: '' }) + oval(0, y, 5, 16, '#ffa640', { c: '' });
  out += line(`M-13 ${y - 16}Q-22 ${y} -13 ${y + 16}M13 ${y - 16}Q22 ${y} 13 ${y + 16}`, 'rgba(120,10,20,.45)', 1.6);
  out += rect(-10, y + 17, 20, 7, GOLD);
  return out + line(`M0 ${y + 24}v7M-4 ${y + 29}l-2 13M0 ${y + 30}v15M4 ${y + 29}l2 13`, GOLD, 2);
}

const LANTERN_BOX = [-46, -2, 92, 110];

// A paper firework: two rings of thin petals.
function burst(r, colour, inner) {
  let out = '';
  [[14, r, colour, 0], [10, r * 0.58, inner, 0.3]].forEach(([n, len, fill, turn]) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + turn;
      const at = (d, side) => [Math.cos(a) * d - Math.sin(a) * side, Math.sin(a) * d + Math.cos(a) * side];
      out += poly([at(len * 0.3, 0), at(len * 0.72, len * 0.07), at(len, 0), at(len * 0.72, -len * 0.07)], fill, { amp: 0.3, c: '' });
    }
  });
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) / 14) * 6.2832;
    out += dot(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16, r * 0.045, colour);
  }
  return out + dot(0, 0, r * 0.12, CREAM);
}

// Steep rounded peaks with a thin gold rim, like layered paper.
function peak(x, base, w, h, fill) {
  const pts = [[-0.5, 0], [-0.34, 0.34], [-0.25, 0.66], [-0.15, 0.93], [-0.03, 1], [0.09, 0.92], [0.17, 0.68], [0.25, 0.72], [0.32, 0.5], [0.5, 0]]
    .map(([a, b]) => [x + a * w, base - b * h]);
  const rim = 'M' + pts.map(([a, b]) => `${f(a)} ${f(b)}`).join('L');
  return poly(pts, fill, { amp: 1.6, c: 's3' }) + line(rim, '#e89a4c', 2, 'opacity=".55"');
}

// A ribbon of paper clouds.
function swirl(x, y, s, fill) {
  return group(x, y, s, poly([[-70, 8], [-52, -6], [-30, -4], [-18, -20], [6, -22], [18, -8], [36, -14], [52, -2], [76, 8], [40, 12], [0, 10], [-38, 13]], fill, { amp: 1, step: 7, c: '' })
    + line('M-18 -3q2 -13 15 -11q10 3 5 10q-6 5 -9 -2M24 0q3 -9 12 -7q7 3 3 8', '#f7c24a', 2, 'opacity=".7"'));
}

// A curved tiled roof with upturned tips. Width w, eaves at y = 0.
function roof(w, h, fill = TILE) {
  const a = w / 2;
  let out = poly([[-a - 16, -h * 0.42], [-a - 4, -h * 0.16], [-a * 0.72, -h * 0.2], [-a * 0.56, -h * 0.62], [-a * 0.46, -h], [a * 0.46, -h], [a * 0.56, -h * 0.62], [a * 0.72, -h * 0.2], [a + 4, -h * 0.16], [a + 16, -h * 0.42], [a + 9, 2], [a * 0.5, 8], [0, 6], [-a * 0.5, 8], [-a - 9, 2]], fill, { amp: 0.7, c: 's2' });
  for (let i = -3; i <= 3; i++) {
    const x = (i * a) / 4.4;
    out += line(`M${f(x * 0.62)} ${f(-h + 7)}Q${f(x * 0.8)} ${f(-h * 0.3)} ${f(x * 1.15)} 2`, 'rgba(255,233,176,.28)', 2.5);
  }
  for (let x = -a; x <= a; x += 13) out += oval(x, 6, 4.2, 4.2, GOLD, { c: '' });
  return out + rect(-a * 0.5, -h - 7, a, 8, DARK_RED)
    + poly([[-a * 0.5, -h - 7], [-a * 0.66, -h - 17], [-a * 0.5, -h + 1]], GOLD, { amp: 0.3 })
    + poly([[a * 0.5, -h - 7], [a * 0.66, -h - 17], [a * 0.5, -h + 1]], GOLD, { amp: 0.3 });
}

function lattice(x, y, w, h) {
  let out = rect(x - 3, y - 3, w + 6, h + 6, WOOD) + rect(x, y, w, h, '#ffc457', { c: '' });
  return out + line(`M${x + w / 3} ${y}v${h}M${x + (w * 2) / 3} ${y}v${h}M${x} ${y + h / 2}h${w}M${x + w / 2} ${y + 3}l${w / 3} ${h / 2 - 3}l${-w / 3} ${h / 2 - 3}l${-w / 3} ${-h / 2 + 3}Z`, WOOD, 1.8);
}

function building(x, y, s, floors, wall = '#a8232c') {
  let out = '';
  let base = 0;
  for (let i = 0; i < floors; i++) {
    const w = 112 - i * 30;
    const h = i ? 44 : 62;
    out += rect(-w / 2, base - h, w, h, wall);
    out += rect(-w / 2 + 3, base - h, 7, h, GOLD, { c: '' }) + rect(w / 2 - 10, base - h, 7, h, GOLD, { c: '' });
    if (i) {
      out += lattice(-25, base - h + 13, 20, 22) + lattice(5, base - h + 13, 20, 22);
    } else {
      out += lattice(-40, base - 44, 23, 24) + lattice(17, base - 44, 23, 24);
      out += poly([[-12, 0], [-12, -36], [-6, -43], [6, -43], [12, -36], [12, 0]], WOOD, { amp: 0.3 }) + line('M0 -41V0', GOLD, 1.5);
      out += dot(-4, -20, 2.2, GOLD) + dot(4, -20, 2.2, GOLD);
    }
    out += group(0, base - h, 1, roof(w + 22, i === floors - 1 ? 40 : 24));
    base -= h + (i === floors - 1 ? 40 : 22);
  }
  return group(x, y, s, rect(-62, -5, 124, 9, '#6d3a42') + out);
}

// A street gate. The sign carries only a pattern.
function gate(x, y, s) {
  let out = '';
  [-72, 72].forEach((px) => {
    out += rect(px - 9, -150, 18, 150, RED, { c: 's2' }) + rect(px - 13, -16, 26, 16, '#8b6a62') + rect(px - 10, -132, 20, 7, GOLD);
  });
  out += rect(-90, -124, 180, 14, DARK_RED, { c: 's2' }) + rect(-88, -152, 176, 12, RED);
  out += rect(-34, -150, 68, 32, GOLD) + rect(-28, -145, 56, 22, DARK_RED, { c: '' });
  [-15, 0, 15].forEach((a) => { out += poly([[a - 6, -134], [a, -141], [a + 6, -134], [a, -127]], GOLD, { amp: 0.2, c: '' }); });
  out += group(-72, -156, 1, roof(58, 24)) + group(72, -156, 1, roof(58, 24)) + group(0, -166, 1, roof(112, 36));
  out += rect(-46, -166, 8, 16, RED) + rect(38, -166, 8, 16, RED);
  return group(x, y, s, out);
}

// A low courtyard wall with a tiled cap and round windows.
function wall(x1, x2, y, s) {
  let out = rect(x1, y - 46 * s, x2 - x1, 50 * s, '#8e2430') + rect(x1 - 5, y - 56 * s, x2 - x1 + 10, 12 * s, TILE);
  for (let x = x1 + 4; x < x2; x += 13 * s) out += oval(x, y - 44 * s, 4 * s, 4 * s, GOLD, { c: '' });
  for (let x = x1 + 32 * s; x < x2 - 16 * s; x += 62 * s) {
    out += oval(x, y - 21 * s, 14 * s, 14 * s, GOLD, { c: '' }) + oval(x, y - 21 * s, 10 * s, 10 * s, '#4a1c26', { c: '' })
      + line(`M${f(x - 10 * s)} ${f(y - 21 * s)}h${f(20 * s)}M${f(x)} ${f(y - 31 * s)}v${f(20 * s)}`, GOLD, 1.6);
  }
  return out;
}

function blossom(x, y, r, fill = '#ffc4d0') {
  let out = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.2832 - 1.57;
    out += oval(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.62, fill, { amp: 0.2, c: '' });
  }
  return out + dot(x, y, r * 0.34, GOLD) + dot(x, y, r * 0.14, DARK_RED);
}

// A crooked plum tree in bloom, in a glazed pot.
function plumTree(x, y, s, flip = 1) {
  let out = poly([[-8, -34], [-12, -76], [4, -112], [-22, -148], [-52, -162], [-66, -190], [-46, -172], [-20, -166], [-10, -196], [-16, -232], [0, -204], [2, -168], [6, -146], [30, -168], [34, -204], [42, -172], [64, -184], [44, -154], [18, -124], [6, -94], [30, -104], [58, -124], [36, -94], [10, -70], [9, -34]], '#3d1820', { amp: 1.3, step: 9 });
  [[-66, -190, 11], [-50, -170, 8], [-34, -163, 10], [-16, -232, 11], [-9, -212, 8], [-13, -188, 10], [1, -168, 7], [34, -204, 11], [33, -183, 8], [64, -184, 10], [50, -167, 8], [27, -150, 9], [-21, -143, 8], [58, -124, 10], [41, -108, 7], [-4, -116, 7], [-60, -156, 6], [12, -240, 6], [44, -218, 6]]
    .forEach(([a, b, r], i) => { out += blossom(a, b, r, i % 3 ? '#ffc4d0' : '#fff0ee'); });
  out += poly([[-30, -36], [30, -36], [22, 0], [-22, 0]], '#1f6f73', { c: 's2' }) + rect(-34, -44, 68, 11, '#2b8f8c');
  out += line('M-22 -20q6 -9 12 0t12 0t12 0t8 0', GOLD, 2.5);
  return group(x, y, s, mirror(flip, out));
}

// Own friendly dragon. The head is at (0, 0) and faces left. The body waves to the right.
function dragon(length, wave) {
  const at = (t) => [t * length, Math.sin(t * Math.PI * 3.1) * wave * (0.5 + t * 0.6)];
  const N = 46;
  const edge = (t, side, extra = 0) => {
    const [x1, y1] = at(Math.max(0, t - 0.01));
    const [x2, y2] = at(Math.min(1, t + 0.01));
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const half = (19 - 13 * t * t + extra) * side;
    const [x, y] = at(t);
    return [x - ((y2 - y1) / len) * half, y + ((x2 - x1) / len) * half];
  };
  const band = (a, b) => Array.from({ length: N + 1 }, (_, i) => edge(i / N, a))
    .concat(Array.from({ length: N + 1 }, (_, i) => edge(1 - i / N, b)));
  let out = '';
  for (let i = 1; i < 24; i++) {
    const t = i / 24;
    out += poly([edge(t - 0.016, -1), edge(t + 0.012, -1, 15), edge(t + 0.024, -1)], i % 2 ? RED : GOLD, { amp: 0.4 });
  }
  // Short paws, drawn before the body so that they tuck under it.
  [0.22, 0.5, 0.76].forEach((t) => {
    const [x, y] = edge(t, 1, -3);
    out += poly([[x - 7, y - 4], [x + 7, y - 4], [x + 6, y + 14], [x + 13, y + 22], [x + 2, y + 20], [x - 3, y + 25], [x - 7, y + 19], [x - 16, y + 21], [x - 7, y + 12]], '#168572', { amp: 0.4 });
  });
  out += poly(band(-1, 1), '#1fa089', { amp: 0.4, c: 's2' }) + poly(band(0.28, 1), GOLD, { amp: 0.3, c: '' });
  for (let i = 1; i < 34; i++) {
    const t = i / 34;
    const [x, y] = edge(t, -0.3);
    const r = 8 - 5 * t;
    out += line(`M${f(x - r * 0.4)} ${f(y - r)}q${f(r * 1.3)} ${f(r)} 0 ${f(r * 2)}`, '#8fe0c6', 2);
    if (i % 2) out += dot(...edge(t, 0.64), 2.4 - t, RED);
  }
  const [tx, ty] = at(1);
  out += poly([[tx - 6, ty - 3], [tx + 20, ty - 24], [tx + 18, ty - 8], [tx + 40, ty - 8], [tx + 22, ty + 3], [tx + 36, ty + 18], [tx + 12, ty + 11], [tx - 4, ty + 5]], RED, { c: 's2' });

  out += poly([[2, -28], [30, -44], [22, -26], [48, -28], [30, -12], [52, 2], [28, 6], [40, 26], [14, 18], [8, 34], [-6, 20]], RED, { amp: 0.8, c: 's2' });
  out += line('M-6 -24Q2 -48 20 -56M5 -43Q-2 -54 0 -62M10 -22Q22 -42 42 -46M25 -37Q26 -48 34 -54', GOLD, 6);
  out += oval(4, -2, 27, 26, '#1fa089', { c: 's2' });
  out += poly([[-2, 14], [-24, 22], [-46, 17], [-38, 30], [-14, 32], [8, 24]], '#168572', { c: 's2' });
  out += poly([[-44, 14], [-6, 12], [-14, 24], [-34, 24]], DARK_RED, { amp: 0.3, c: '' });
  out += oval(-27, 2, 24, 15, '#2cb59b', { c: 's2' }) + oval(-45, -5, 8, 7, '#2cb59b') + dot(-47, -6, 2.6, '#0f4f45');
  out += line('M-48 12Q-30 17 -10 11', '#0f4f45', 2.5) + poly([[-36, 13], [-31, 22], [-27, 14]], '#fff', { amp: 0.1, c: '' });
  out += line('M-44 3Q-70 -2 -68 -20q4 -10 11 -3M-38 10Q-58 30 -76 24q-9 -6 0 -11', CREAM, 2.8);
  out += oval(-4, -13, 12, 13, '#fff') + dot(-7, -11, 6, '#1c1230') + dot(-9, -14, 2.2, '#fff');
  out += line('M-18 -27Q-6 -36 8 -28', GOLD, 5) + oval(8, 8, 7, 5, '#f2808a', { c: '' });
  return out;
}

// A sagging cord with small lanterns, for the static rows.
function garland(x1, y1, x2, y2, sag, size, count) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag * 2;
  let out = line(`M${f(x1)} ${f(y1)}Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}`, '#3a0c16', 2);
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const q = (a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    out += group(q(x1, mx, x2), q(y1, my, y2), size, lantern(5));
  }
  return out;
}

function scene(ctx) {
  const { W, H, s, cx, oy, gy, hz, narrow, keepIn, sprite } = ctx;
  let back = sky(W, H, [[0, '#2c0a2c'], [0.4, '#711430'], [0.72, '#b62c30'], [0.92, '#f08a3c']]);
  for (let i = 0; i < 46; i++) back += dot(rnd(0, W), rnd(0, hz * 0.45), rnd(0.7, 1.8), CREAM, rnd(0.3, 0.9));
  const my = oy + 245 * s;
  const mr = 138 * s;
  back += dot(cx, my, mr * 1.3, '#ffc04a', 0.09) + dot(cx, my, mr * 1.15, '#ffc04a', 0.13);
  back += oval(cx, my, mr, mr, '#f3a640', { c: 's2' }) + oval(cx, my, mr * 0.85, mr * 0.85, '#f8bd55', { c: '' });

  const far = narrow
    ? [[20, 150, 230], [360, 170, 260], [110, 170, 130]]
    : [[cx - 265 * s, 230 * s, 260 * s], [cx + 180 * s, 210 * s, 250 * s], [W * 0.62, 340, 280], [W * 0.94, 380, 340], [cx - 130 * s, 200 * s, 150 * s]];
  far.forEach(([x, w, h], i) => { back += peak(x, hz - 10, w, h, i % 2 ? '#681a40' : '#7a2148'); });
  // Bands of mist separate the peaks from the town.
  [[0.14, 118, 1.3], [0.55, 96, 1], [0.86, 132, 1.5]].forEach(([x, up, size]) => { back += swirl(W * x, hz - up * s, size * s, '#a83a55'); });
  back += ridge(W, H, [hz - 66, hz - 92, hz - 58, hz - 80, hz - 52, hz - 96, hz - 62], '#5c1538');
  back += swirl(narrow ? W * 0.2 : cx - 230 * s, hz - 108 * s, 0.9 * s, '#d9594a') + swirl(narrow ? W * 0.86 : cx + 185 * s, hz - 170 * s, 0.8 * s, '#c9424a');

  const works = narrow
    ? [[W - 26, oy + 16 * s, 22, GOLD, '#ff8a9a'], [W * 0.08, hz - 250 * s, 28, '#ff8a9a', GOLD], [W - 30, hz - 150 * s, 26, CREAM, GOLD]]
    : [[cx - 262 * s, oy + 75 * s, 48 * s, GOLD, '#ff8a9a'], [cx + 205 * s, oy + 82 * s, 44 * s, CREAM, GOLD], [W * 0.57, 64, 42, '#ff8a9a', GOLD]];
  works.forEach(([x, y, r, colour, inner], i) => sprite({
    x, y, box: [-r * 1.25, -r * 1.25, r * 2.5, r * 2.5], markup: burst(r, colour, inner), motion: { pulse: [0.4, 2.6 + i * 0.8] },
  }));

  // The head stays beside the man's face, above every roof.
  if (narrow) {
    sprite({ x: W - 48, y: oy + 205 * s, scale: 0.74 * s, box: [-420, -110, 500, 220], markup: mirror(-1, dragon(380, 34)), motion: { bobY: [6, 5] } });
  } else {
    sprite({ x: cx + 176 * s, y: oy + 185 * s, scale: s, box: [-640, -110, 730, 220], markup: mirror(-1, dragon(560, 36)), motion: { bobY: [8, 5.5] } });
  }

  // Cords of the swaying lanterns. The sprites hang from these points.
  const high = oy - 28 * s;
  const hang = narrow
    ? [[20, high + 52, 0.62], [W - 22, high + 78, 0.6]]
    : [[cx - 260 * s, high + 24 * s, 0.82 * s], [cx + 105 * s, high + 18 * s, 0.72 * s], [cx + 165 * s, high + 27 * s, 0.9 * s], [cx + 228 * s, high + 16 * s, 0.66 * s]];
  let cords = '';
  if (narrow) {
    cords = line(`M-10 ${high + 40}Q20 ${high + 58} 60 ${high + 40}M${W + 10} ${high + 62}Q${W - 24} ${high + 86} ${cx + 50 * s} ${oy - 8 * s}`, '#3a0c16', 2);
  } else {
    const [a, b, c, d] = hang;
    cords = line(`M-10 ${a[1] - 16}Q${a[0] - 40} ${a[1] + 2} ${a[0]} ${a[1]}T${cx - 190 * s} ${oy - 16 * s}`, '#3a0c16', 2)
      + line(`M${cx + 48 * s} ${oy - 14 * s}L${b[0]} ${b[1]}L${c[0]} ${c[1]}L${d[0]} ${d[1]}L${cx + 290 * s} ${oy}`, '#3a0c16', 2);
  }
  back += cords;
  hang.forEach(([x, y, size], i) => sprite({ x, y, scale: size, box: LANTERN_BOX, markup: lantern(10 + (i % 2) * 16), motion: { sway: [5, 3.4 + i * 0.5] } }));

  let front = ridge(W, H, [hz - 24, hz - 38, hz - 20, hz - 34, hz - 22], '#45102c');
  if (narrow) {
    front += wall(cx - 120 * s, cx + 90 * s, hz + 8, 0.6) + building(W * 0.06, hz + 4, 0.62, 2) + gate(W - 52, hz + 10, 0.52);
    front += garland(W * 0.06, hz - 70, cx - 20, hz - 66, 16, 0.3, 4);
  } else {
    front += wall(cx - 70 * s, cx + 140 * s, hz + 6, 0.85 * s);
    front += building(cx - 325 * s, hz + 4, 1.0 * s, 2, '#b8432f') + building(cx - 105 * s, hz + 2, 0.8 * s, 1);
    front += gate(cx + 208 * s, hz + 10, 0.86 * s);
    front += building(W * 0.66, hz - 4, 1.1, 1, '#b8432f') + building(W * 0.9, hz, 1.25, 3) + building(W * 0.77, hz - 16, 0.9, 2);
    front += garland(cx - 270 * s, hz - 80 * s, cx - 105 * s, hz - 72 * s, 16 * s, 0.34 * s, 3)
      + garland(cx - 70 * s, hz - 72 * s, cx + 143 * s, hz - 108 * s, 22 * s, 0.34 * s, 4);
  }
  // Paved street.
  front += ridge(W, H, [gy - 44 * s, gy - 40 * s, gy - 46 * s, gy - 38 * s, gy - 43 * s], '#8d4650');
  for (let row = 0; row < 5; row++) {
    const y = gy - 28 * s + row * 19 * s;
    for (let x = (row % 2) * 24 * s - 20; x < W; x += 52 * s) {
      front += poly([[x, y], [x + 45 * s, y], [x + 46 * s, y + 13 * s], [x - 1, y + 13 * s]], row % 2 ? '#7a3845' : '#9d525a', { amp: 0.8, c: '' });
    }
  }
  if (narrow) {
    front += plumTree(W - 20, gy + 14, 0.36, -1) + plumTree(16, gy - 26 * s, 0.34);
  } else {
    front += plumTree(keepIn(cx - 278 * s, 66 * s), gy + 6, 0.86 * s) + plumTree(keepIn(cx + 210 * s, 52 * s), gy + 16, 0.62 * s, -1);
    front += plumTree(W * 0.975, gy - 6, 1.1, -1);
  }
  return [back, front];
}

function paperBit(h, r, colour) {
  return h.poly([[-r, -r * 0.6], [r * 0.9, -r * 0.9], [r, r * 0.6], [-r * 0.8, r * 0.9]], colour, { amp: 0.2, c: '' });
}

// A knot button: a gold loop on each side of a bead.
function knot(y) {
  return line(`M-4 ${y}q-8 -7 -13 0q5 7 13 0M4 ${y}q8 -7 13 0q-5 7 -13 0`, GOLD, 2.6) + dot(0, y, 4.2, CREAM);
}

export default {
  id: 'anul-chinezesc',
  name: 'Anul Nou Chinezesc',
  palette: {
    '--ink': '#3a0f18',
    '--card': '#fdf0d5',
    '--key': '#fffaf0',
    '--key-text': '#3a0f18',
    '--key-hit': '#2f7a36',
    '--key-miss': '#dfc59a',
    '--accent': '#b81d26',
    '--accent-text': '#fff3cf',
    '--title': '#ffd35c',
    '--title-outline': '#4a0a1c',
  },
  confetti: [GOLD, RED, CREAM, '#f4861f', '#ff8a9a', '#1fa089'],
  gallows: {
    wood: '#b3262c',
    dark: '#841a26',
    decor: () => {
      let out = rect(-208, -36, 16, 36, GOLD) + rect(20, -34, 10, 33, GOLD) + rect(-204, 120, 36, 8, GOLD) + rect(-204, 340, 36, 8, GOLD);
      out += group(-64, -3, 0.62, lantern(8, false));
      // A string of paper firecrackers on the post.
      out += line('M-186 134V262', CREAM, 2);
      for (let i = 0; i < 6; i++) {
        const y = 148 + i * 19;
        const side = i % 2 ? 1 : -1;
        out += group(-186 + side * 9, y, 1, rect(-6, -11, 12, 23, RED) + rect(-6, -11, 12, 5, GOLD, { c: '' }) + rect(-6, 7, 12, 5, GOLD, { c: '' }), -side * 24);
      }
      // A pot of mandarins at the foot.
      out += poly([[-214, 420], [-154, 420], [-163, 458], [-205, 458]], '#1f6f73', { c: 's2' }) + rect(-219, 412, 70, 11, '#2b8f8c') + line('M-200 438q8 -10 16 0t16 0', GOLD, 3);
      [[-204, 400], [-164, 402], [-184, 382], [-196, 372], [-170, 376]].forEach(([x, y]) => {
        out += oval(x - 9, y - 4, 12, 7, '#2f7a46') + oval(x + 8, y + 6, 12, 7, '#3f9455');
      });
      [[-200, 405], [-180, 401], [-164, 408], [-190, 386], [-172, 384], [-182, 367]].forEach(([x, y]) => {
        out += oval(x, y, 10, 10, '#f6921e') + dot(x - 3, y - 3, 2.4, CREAM);
      });
      return out;
    },
  },
  man: {
    skin: '#f7cfa6',
    sleeve: RED,
    mitten: GOLD,
    cuff: GOLD,
    leg: '#3c1242',
    legStripe: GOLD,
    boot: '#1f1224',
    bootTrim: CREAM,
    harness: { strap: '#3c1242', back: '#2a0c30', stitch: GOLD, buckle: GOLD },
    // A round cap with a gold crest, two little antlers and pompoms, like a dance dragon.
    hat: () => {
      let out = line('M-40 92Q-56 74 -52 56M-50 71L-66 66M40 92Q56 74 52 56M50 71L66 66', GOLD, 7);
      out += oval(-52, 53, 9, 9, '#fff4dc') + oval(52, 53, 9, 9, '#fff4dc');
      out += poly([[-64, 120], [-62, 98], [-46, 82], [-20, 73], [20, 73], [46, 82], [62, 98], [64, 120], [0, 112]], RED, { c: 's2' });
      out += line('M-34 82Q-44 96 -44 112M34 82Q44 96 44 112M0 74V88', GOLD, 2.5);
      out += oval(0, 68, 11, 10, GOLD) + dot(-3, 65, 3, CREAM);
      out += poly([[-72, 126], [-68, 110], [-34, 104], [0, 102], [34, 104], [68, 110], [72, 126], [36, 119], [0, 117], [-36, 119]], GOLD, { c: 's2' });
      for (let x = -54; x <= 54; x += 18) out += dot(x, 111 + (x * x) / 520, 3.2, DARK_RED);
      out += poly([[0, 82], [13, 90], [24, 88], [19, 100], [7, 104], [0, 112], [-7, 104], [-19, 100], [-24, 88], [-13, 90]], GOLD, { amp: 0.3 });
      out += oval(0, 96, 6, 6, '#1fa089');
      return out + oval(-70, 134, 9, 9, '#fff4dc') + oval(70, 134, 9, 9, '#fff4dc') + line('M-69 120v7M69 120v7', GOLD, 3);
    },
    torso: () => {
      let out = poly([[-42, 212], [42, 212], [56, 240], [64, 310], [32, 318], [0, 311], [-32, 318], [-64, 310], [-56, 240]], GOLD, { c: 's2' });
      out += poly([[-36, 214], [36, 214], [50, 242], [57, 304], [31, 310], [0, 303], [-31, 310], [-57, 304], [-50, 242]], RED, { c: '' });
      out += line('M0 232V304', GOLD, 4);
      // Paper cloud curls at the hem.
      [-1, 1].forEach((m) => {
        out += line(`M${m * 50} 299q${-m * 3} -20 ${-m * 18} -15q${-m * 9} 6 ${-m * 2} 11q${m * 7} 2 ${m * 6} -5M${m * 32} 301q${-m * 6} -11 ${-m * 20} -4`, GOLD, 3);
      });
      return out;
    },
    print: () => knot(275) + knot(293),
    scarf: () => poly([[-40, 213], [-22, 222], [0, 228], [22, 222], [40, 213], [38, 229], [20, 237], [3, 240], [0, 233], [-3, 240], [-20, 237], [-38, 229]], DARK_RED, { c: 's2' })
      + line('M-38 228Q-20 238 -3 240M38 228Q20 238 3 240', GOLD, 3.5) + knot(248),
  },
  particles: { motion: 'fall', count: 44, colors: [GOLD, '#ff5a46', CREAM, GOLD], size: [2.4, 4.6], speed: [16, 36], sway: 18, shape: paperBit },
  scene,
};
