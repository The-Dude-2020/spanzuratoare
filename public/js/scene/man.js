// The little man, in his own coordinates: head centre (0, 166), belt y 250, soles y 373.
import * as h from './paper.js';

const { poly, oval, rect, line, dot, group, limb, mirror, f } = h;

// Each part is one layer: box [x, y, width, height], the joint it turns around,
// and the number of misses that shows it.
export const PARTS = {
  legL: { box: [-70, 280, 70, 100], pivot: [-21, 294], step: 5 },
  legR: { box: [0, 280, 70, 100], pivot: [21, 294], step: 6 },
  torso: { box: [-85, 200, 170, 130], pivot: [0, 300], step: 2 },
  belt: { box: [-80, 232, 160, 42], pivot: [0, 250], step: 0 },
  armL: { box: [-130, 195, 140, 125], pivot: [-30, 228], step: 3 },
  armR: { box: [-10, 195, 140, 125], pivot: [30, 228], step: 4 },
  scarf: { box: [-60, 200, 120, 90], pivot: [0, 214], step: 2 },
  head: { box: [-125, 45, 250, 205], pivot: [0, 222], step: 1 },
};

export const FACE = { calm: 0, worried: 1, sweating: 2, dizzy: 3, happy: 4 };

export function faceFor(misses) {
  if (misses >= 6) return FACE.dizzy;
  if (misses >= 5) return FACE.sweating;
  return misses >= 3 ? FACE.worried : FACE.calm;
}

// With no body yet, the head sits on the belt strap, in front of it.
export const HEAD_REST = 17;
export const HEAD_CHIN = 227;
export const BELT_TOP = 241;
export const SOLE = 373;

const INK = '#2a2036';

function face(state) {
  const eyes = oval(-24, 155, 24, 27, '#fff') + oval(24, 155, 24, 27, '#fff');
  if (state === FACE.dizzy) {
    const spiral = (x) => line(`M${x} 155` + Array.from({ length: 44 }, (_, i) => {
      const a = i * 0.42;
      const r = i * 0.38;
      return `L${f(x + r * Math.cos(a))} ${f(155 + r * Math.sin(a))}`;
    }).join(''), INK, 3.2);
    return eyes + spiral(-24) + spiral(24)
      + poly([[-25, 197], [-10, 193], [4, 198], [18, 192], [26, 198], [14, 210], [-12, 211]], '#5c2233', { amp: 0.5 })
      + poly([[-2, 204], [18, 202], [22, 219], [15, 229], [5, 228], [-1, 217]], '#ec6f86', { amp: 0.4, step: 6 })
      + line('M9 207l3 14', '#b84360', 2);
  }
  if (state === FACE.happy) {
    return eyes + line('M-37 160Q-24 141 -11 160M11 160Q24 141 37 160', INK, 5)
      + poly([[-27, 196], [-10, 199], [10, 199], [27, 196], [19, 214], [6, 222], [-6, 222], [-19, 214]], '#7a2b3c', { amp: 0.3, step: 7 })
      + oval(0, 215, 11, 5, '#ec6f86', { c: '' });
  }
  const look = [[-17, 159, 17, 159], [-18, 157, 18, 157], [-15, 152, 15, 152]][state];
  const r = state === FACE.sweating ? 4.5 : 6.5;
  let out = eyes + oval(look[0], look[1], r, r, INK, { c: '' }) + oval(look[2], look[3], r, r, INK, { c: '' })
    + oval(look[0] - 2, look[1] - 2.5, 2, 2, '#fff', { c: '' }) + oval(look[2] - 2, look[3] - 2.5, 2, 2, '#fff', { c: '' });
  if (state === FACE.calm) {
    out += poly([[-19, 198], [-8, 201], [8, 201], [19, 198], [12, 209], [0, 213], [-12, 209]], '#7a2b3c', { amp: 0.3, step: 7 });
  }
  if (state === FACE.worried) out += line('M-19 207q7 -8 13 -2t13 0t12 1', INK, 3.5);
  if (state === FACE.sweating) {
    out += poly([[-22, 200], [22, 198], [19, 213], [-19, 214]], '#fff', { amp: 0.4 })
      + line('M-21 207h41M-11 200v13M0 200v13M11 199v13', INK, 1.6) + line('M-22 200L22 198L19 213L-19 214Z', INK, 2.5);
    const drop = (x, y, s) => group(x, y, s, poly([[0, -13], [7, 0], [6, 7], [0, 10], [-6, 7], [-7, 0]], '#7fd0f5', { amp: 0.2, step: 6 })
      + oval(-2.5, 3, 1.8, 3, '#fff', { c: '' }));
    out += drop(-59, 152, 1.15) + drop(60, 168, 0.95) + drop(-92, 136, 0.75);
  }
  return out;
}

export function head(look, state) {
  const { skin, hair = '#d9702b', brow = '#8a4a24' } = look;
  let out = oval(-72, 172, 11, 14, skin) + oval(72, 172, 11, 14, skin);
  out += oval(0, 166, 74, 61, skin, { c: 's2' });
  out += oval(-52, 193, 12, 8, '#f09a8c', { c: '' }) + oval(52, 193, 12, 8, '#f09a8c', { c: '' });
  [[-55, 182], [-47, 184], [-52, 177], [55, 182], [47, 184], [52, 177]].forEach(([x, y]) => { out += dot(x, y, 1.6, '#c9835e'); });
  out += face(state) + oval(0, 187, 8, 7, '#efa985');
  if (state === FACE.worried) out += line('M-42 130L-16 121M42 130L16 121', brow, 5);
  if (state === FACE.sweating) out += line('M-44 128L-14 118M44 128L14 118', brow, 5);
  out += poly([[-70, 130], [-80, 158], [-70, 151], [-68, 168], [-58, 140], [-50, 126]], hair, { amp: 0.5, step: 8 })
    + poly([[68, 130], [80, 154], [70, 150], [70, 166], [58, 138], [50, 126]], hair, { amp: 0.5, step: 8 });
  return out + `<g transform="translate(0 -9)">${look.hat?.(h) ?? ''}</g>`;
}

// Shown for a moment over the open eyes.
export function lids(look) {
  return oval(-24, 155, 25, 28, look.skin, { c: '' }) + oval(24, 155, 25, 28, look.skin, { c: '' })
    + line('M-42 158Q-24 170 -7 158M7 158Q24 170 42 158', INK, 3.5);
}

export function arm(look, side) {
  const { sleeve, sleeveStripe, mitten, cuff = '#fdf1d6' } = look;
  const hand = oval(0, 9, 14, 17, mitten)
    + poly([[-9 * side, 2], [-22 * side, -1], [-23 * side, 9], [-10 * side, 16]], mitten, { amp: 0.4, step: 6 })
    + rect(-14, -10, 28, 11, cuff);
  return limb([30 * side, 228], [88 * side, 275], 30, 23, sleeve, sleeveStripe)
    + oval(34 * side, 232, 16, 16, sleeve, { c: '' })
    + group(91 * side, 278, 1, hand, -48 * side);
}

export function leg(look, side) {
  const { leg: colour, legStripe, boot, bootTrim = '#fdf1d6' } = look;
  return limb([21 * side, 292], [27 * side, 350], 30, 25, colour, legStripe)
    + mirror(side, poly([[13, 340], [41, 339], [44, 351], [59, 358], [58, 372], [13, 373]], boot, { amp: 0.6, step: 9 })
      + rect(11, 336, 32, 9, bootTrim));
}

export function torso(look) {
  return (look.torso?.(h) ?? '') + (look.print?.(h) ?? '');
}

export function scarf(look) {
  return look.scarf?.(h) ?? '';
}

const harness = (look) => ({ strap: '#7a4a2b', back: '#5c3720', stitch: '#e8c48a', buckle: '#f4c542', width: 53, ...look.harness });

// The front strap of the chest harness.
export function belt(look) {
  const { strap, stitch, buckle, width: w } = harness(look);
  let out = poly([[-w, 241], [-w * 0.5, 248], [0, 250], [w * 0.5, 248], [w, 241], [w, 257], [w * 0.5, 264], [0, 266], [-w * 0.5, 264], [-w, 257]], strap, { amp: 0.6, c: 's2' });
  out += line(`M${-w + 7} 250Q0 265 ${w - 7} 250`, stitch, 1.6, 'stroke-dasharray="4 4"');
  return out + rect(-11, 249, 22, 18, buckle) + rect(-5, 254, 10, 8, strap, { c: '' });
}

// The back half of the harness, which makes the empty loop read as a harness.
export function beltBack(look) {
  const { back, width: w } = harness(look);
  return poly([[-w, 241], [-w * 0.5, 232], [0, 230], [w * 0.5, 232], [w, 241], [w, 251], [w * 0.5, 243], [0, 241], [-w * 0.5, 243], [-w, 251]], back, { amp: 0.6 });
}

// A paper tag that waits under the empty harness.
export function tag(look) {
  const { strap, stitch } = harness(look);
  return line('M0 266Q6 280 0 292', stitch, 2.5)
    + poly([[-17, 292], [-9, 284], [9, 284], [17, 292], [17, 330], [-17, 330]], '#fdf6e6', { c: 's2' })
    + dot(0, 292, 3, strap)
    + line('M-7 305Q-7 298 0 298Q8 298 8 305Q8 310 0 313V317', strap, 4.5) + dot(0, 324, 3, strap);
}

export function star() {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * 6.2832 - 1.5708;
    const r = i % 2 ? 6 : 14;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  return poly(pts, '#ffd95a', { amp: 0.3 });
}
