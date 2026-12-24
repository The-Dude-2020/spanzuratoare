import { poly, oval, rect, line, dot, group, ridge, sky, rnd } from '../paper.js';
import { cloud, CLOUD_BOX } from '../props.js';

function pumpkin(x, y, s, face = true) {
  let out = poly([[-4, -54], [2, -72], [13, -74], [8, -66], [8, -52]], '#5d7a34');
  out += oval(-22, -28, 24, 28, '#e06a16') + oval(22, -28, 24, 28, '#e06a16') + oval(0, -28, 27, 31, '#f4861f');
  if (face) {
    out += poly([[-22, -34], [-13, -46], [-6, -33]], '#ffd95a') + poly([[6, -33], [13, -46], [22, -34]], '#ffd95a');
    out += poly([[-24, -22], [-12, -17], [-7, -22], [0, -16], [7, -22], [12, -17], [24, -22], [14, -7], [0, -4], [-14, -7]], '#ffd95a', { amp: 0.4 });
  } else {
    out += line('M-13 -52Q-22 -28 -13 -5M13 -52Q22 -28 13 -5', 'rgba(120,45,0,.35)', 2.5);
  }
  return group(x, y, s, out);
}

function deadTree(x, y, s, flip = 1) {
  const tree = poly([[-18, 0], [-9, -60], [-13, -120], [-52, -150], [-74, -190], [-56, -172], [-60, -205], [-46, -166], [-14, -145], [-10, -185], [-28, -235], [-6, -200], [-2, -248], [5, -190], [3, -150], [34, -180], [40, -222], [46, -188], [74, -200], [42, -168], [8, -116], [10, -70], [34, -78], [62, -102], [38, -66], [12, -48], [18, 0], [0, -8]], '#24153f', { amp: 1.4, step: 10 });
  return group(x, y, s, `<g transform="scale(${flip} 1)">${tree}</g>`);
}

function crookedHouse(x, y, s) {
  let out = poly([[30, -175], [50, -182], [56, -120], [34, -115]], '#2d1c4a');
  out += poly([[-60, 0], [-50, -90], [-57, -128], [44, -138], [52, -70], [62, 0]], '#4a3072');
  out += poly([[-76, -118], [-20, -168], [-2, -214], [18, -238], [14, -205], [64, -130], [45, -127], [14, -172], [-58, -112]], '#24153f');
  out += poly([[-58, -115], [-6, -170], [46, -130]], '#4a3072', { c: '' });
  const window = (a, b, w, h, r) => group(a, b, 1, rect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, '#24153f')
    + rect(-w / 2, -h / 2, w, h, '#ffcf4d', { c: '' }) + line(`M0 ${-h / 2}V${h / 2}M${-w / 2} 0H${w / 2}`, '#24153f', 3), r);
  out += window(-27, -87, 27, 30, -7) + window(25, -92, 25, 28, 8) + window(-4, -143, 20, 22, 4);
  out += poly([[-14, 0], [-16, -36], [-2, -48], [14, -37], [13, 0]], '#ffb13b') + poly([[-9, 0], [-10, -33], [-2, -40], [8, -33], [8, 0]], '#24153f');
  out += rect(22, -48, 26, 26, '#ffcf4d') + line('M35 -48v26M22 -35h26', '#24153f', 3);
  return group(x, y, s, out);
}

function bat() {
  const wing = (m) => poly([[0, -4], [12 * m, -15], [24 * m, -14], [44 * m, -20], [38 * m, -5], [40 * m, 8], [29 * m, 1], [21 * m, 9], [13 * m, 2], [0, 8]], '#1b0f30', { amp: 0.4, c: '' });
  return wing(-1) + wing(1) + oval(0, 0, 8, 11, '#1b0f30')
    + poly([[-8, -5], [-7, -18], [-1, -9], [1, -9], [7, -18], [8, -5]], '#1b0f30', { c: '' })
    + oval(-3, -3, 2, 2, '#ffd95a', { c: '' }) + oval(3, -3, 2, 2, '#ffd95a', { c: '' });
}

function scene(ctx) {
  const { W, H, s, cx, gy, hz, oy, narrow, keepIn, sprite } = ctx;
  let back = sky(W, H, [[0, '#21134a'], [0.5, '#4b2a7b'], [0.85, '#a1528c']]);
  for (let i = 0; i < 60; i++) back += dot(rnd(0, W), rnd(0, hz * 0.7), rnd(0.7, 2), '#fff3c4', rnd(0.4, 1));
  const mx = cx + 45 * s;
  const my = oy + 150 * s;
  const mr = 128 * s;
  back += dot(mx, my, mr * 1.28, '#ffe9a8', 0.1) + dot(mx, my, mr * 1.12, '#ffe9a8', 0.14);
  back += oval(mx, my, mr, mr, '#ffe7a3', { c: 's2', amp: 1 });
  back += oval(mx - mr * 0.48, my - mr * 0.2, mr * 0.17, mr * 0.15, '#f4d584', { c: '' })
    + oval(mx + mr * 0.55, my + mr * 0.28, mr * 0.22, mr * 0.2, '#f4d584', { c: '' })
    + oval(mx + mr * 0.35, my - mr * 0.55, mr * 0.1, mr * 0.09, '#f4d584', { c: '' });
  sprite({ x: mx - mr, y: my + mr * 0.55, scale: narrow ? 0.7 : 1.1, box: CLOUD_BOX, markup: cloud('#7a4c96'), motion: { driftX: [35, 38] } });
  sprite({ x: W * 0.93, y: 90, scale: 0.8, box: CLOUD_BOX, markup: cloud('#5d3a86'), motion: { driftX: [30, 54] } });

  // Everything from here on stands in front of the moving clouds.
  let front = ridge(W, H, [hz - 140, hz - 80, hz - 150, hz - 75, hz - 100, hz - 175, hz - 105], '#5a3478');
  front += ridge(W, H, narrow ? [hz - 40, hz - 55, hz - 40, hz - 90, hz - 125] : [hz - 40, hz - 75, hz - 35, hz - 60, hz - 105, hz - 70, hz - 50], '#432760');
  if (narrow) {
    front += crookedHouse(W - 44, hz - 75, 0.7) + deadTree(12, hz - 20, 0.85) + deadTree(W * 0.3, hz - 35, 0.42, -1);
  } else {
    front += crookedHouse(cx + 205 * s, hz - 42, 1.45 * s) + deadTree(cx - 250 * s, hz + 8, 1.55 * s) + deadTree(cx - 90 * s, hz - 35, 0.7 * s, -1)
      + deadTree(W * 0.97, hz - 5, 1.3, -1) + deadTree(W * 0.6, hz - 30, 0.75);
  }
  front += ridge(W, H, [hz - 22, hz - 36, hz - 16, hz - 34, hz - 20], '#332052');
  const mist = (w, h) => oval(0, 0, w, h, '#e9d5ff', { c: '', a: 'opacity=".16"' }) + oval(w * 0.2, -h * 0.4, w * 0.6, h * 0.7, '#e9d5ff', { c: '', a: 'opacity=".12"' });
  front += group(W * 0.2, hz - 8, 1, mist(W * 0.36, 16)) + group(W * 0.8, hz - 26, 1, mist(W * 0.3, 13));
  front += ridge(W, H, [gy - 46 * s, gy - 34 * s, gy - 44 * s, gy - 28 * s, gy - 42 * s], '#3f6150');
  if (narrow) {
    front += pumpkin(keepIn(cx + 118 * s, 30), gy + 4 * s, 0.85 * s);
  } else {
    front += pumpkin(keepIn(cx + 165 * s, 52 * s), gy + 2, 1.2 * s) + pumpkin(keepIn(cx + 210 * s, 36 * s), gy + 14, 0.8 * s, false);
  }
  front += ridge(W, H, [gy + 28 * s, gy + 44 * s, gy + 24 * s, gy + 40 * s], '#2c4a41');
  sprite({ x: W * 0.5, y: gy + 18, box: [-W * 0.42, -30, W * 0.84, 50], markup: mist(W * 0.4, 14), motion: { driftX: [45, 26] }, above: true });

  const bats = narrow
    ? [[52, 92, 0.62], [W - 43, H * 0.23, 0.72], [W * 0.42, 82, 0.42]]
    : [[cx - 215 * s, oy + 160 * s, 0.9], [cx + 195 * s, oy + 70 * s, 1.15], [cx + 250 * s, oy + 165 * s, 0.65], [W * 0.57, 55, 0.55]];
  bats.forEach(([x, y, size], i) => sprite({
    x, y, scale: size, box: [-48, -24, 96, 38], markup: bat(), above: true,
    motion: { driftX: [22, 9 + i * 3], bobY: [8, 3.1 + i * 0.7], squash: [0.45, 1] },
  }));
  return [back, front];
}

export default {
  id: 'halloween',
  name: 'Halloween',
  palette: {
    '--ink': '#2a1b3d',
    '--card': '#f6e9d2',
    '--key': '#fffaf0',
    '--key-text': '#2a1b3d',
    '--key-hit': '#2f7a36',
    '--key-miss': '#d6c6a4',
    '--accent': '#f08a24',
    '--accent-text': '#22143a',
    '--title': '#ffb13b',
    '--title-outline': '#1c0f33',
  },
  gallows: {
    wood: '#8a5a44',
    dark: '#6d4334',
    decor: () => line('M-91 -3L-30 -3M-91 -3L-43 26M-91 -3L-66 44M-91 -3L-100 8M-40 -3Q-58 4 -54 19Q-72 18 -75 30Q-84 22 -94 2M-62 -3Q-70 2 -69 10Q-79 10 -81 15', 'rgba(255,255,255,.65)', 1.4)
      + pumpkin(-146, 462, 0.78) + pumpkin(-214, 458, 0.52, false),
  },
  man: {
    skin: '#f7cfa6',
    sleeve: '#7bbf3f',
    sleeveStripe: '#3d2a5c',
    mitten: '#b77be0',
    cuff: '#e7d6ff',
    leg: '#7bbf3f',
    legStripe: '#3d2a5c',
    boot: '#2b1b45',
    bootTrim: '#b77be0',
    harness: { width: 66 },
    // A witch hat with a buckle.
    hat: () => poly([[-48, 116], [-30, 90], [-12, 72], [14, 66], [46, 70], [60, 88], [38, 82], [24, 85], [34, 100], [46, 118]], '#2b1b45', { c: 's2' })
      + poly([[-42, 107], [-33, 94], [31, 96], [40, 110], [0, 106]], '#f4861f')
      + rect(-10, 93, 20, 17, '#ffd95a') + rect(-4, 98, 8, 8, '#f4861f', { c: '' })
      + poly([[-92, 128], [-70, 114], [-30, 108], [10, 107], [62, 112], [94, 124], [66, 126], [20, 121], [-30, 122], [-68, 128]], '#2b1b45', { c: 's2' }),
    // A pumpkin costume. The print is the carved face.
    torso: () => oval(-33, 263, 36, 49, '#d9640f') + oval(33, 263, 36, 49, '#d9640f') + oval(0, 265, 40, 52, '#f4861f')
      + line('M-18 219Q-34 262 -18 311M18 219Q34 262 18 311', 'rgba(125,45,0,.35)', 3),
    print: () => poly([[-17, 275], [-9, 268], [-4, 277]], '#ffd95a') + poly([[4, 277], [9, 268], [17, 275]], '#ffd95a')
      + poly([[-22, 288], [-10, 291], [-5, 286], [1, 293], [8, 287], [22, 288], [12, 301], [-11, 301]], '#ffd95a', { amp: 0.4 }),
    scarf: () => poly([[-42, 214], [-28, 224], [-14, 221], [0, 236], [14, 221], [28, 224], [42, 214], [30, 233], [15, 231], [2, 245], [-14, 232], [-30, 234]], '#8b4fc4', { amp: 0.5 }),
  },
  particles: { motion: 'float', count: 18, colors: ['#ffe9a0'], size: [1.4, 3.2], speed: [8, 16], sway: 24 },
  scene,
};
