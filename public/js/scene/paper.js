// Cut-paper drawing helpers. Every function returns an SVG markup string.

let seed = 1;
let gradientId = 0;

export function reseed(value) { seed = value; }

// Seeded, so a rebuild after a resize draws the same shapes again.
export function rnd(a = 0, b = 1) {
  seed = (seed * 16807) % 2147483647;
  return a + (b - a) * (seed / 2147483647);
}

export const f = (n) => Math.round(n * 10) / 10;

// Jitters every edge, so the outline looks cut with scissors.
function cut(pts, amp = 1, step = 14) {
  let d = '';
  pts.forEach(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const n = Math.max(1, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const j = k ? rnd(-amp, amp) : 0;
      d += (d ? 'L' : 'M') + f(x1 + (x2 - x1) * t - ((y2 - y1) / len) * j) + ' '
        + f(y1 + (y2 - y1) * t + ((x2 - x1) / len) * j);
    }
  });
  return d + 'Z';
}

// Options: amp (jitter), step, c (shadow class: s1, s2, s3 or ''), a (extra attributes).
export function poly(pts, fill, o = {}) {
  return `<path d="${cut(pts, o.amp ?? 1, o.step)}" fill="${fill}" class="${o.c ?? 's1'}"${o.a ? ' ' + o.a : ''}/>`;
}

export function oval(cx, cy, rx, ry, fill, o = {}) {
  const pts = Array.from({ length: 36 }, (_, i) => [
    cx + rx * Math.cos((i / 36) * 6.2832),
    cy + ry * Math.sin((i / 36) * 6.2832),
  ]);
  return poly(pts, fill, { amp: 0.7, step: 9, ...o });
}

export function rect(x, y, w, h, fill, o) {
  return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
}

export function line(d, stroke, width, attrs = '') {
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
}

export function dot(x, y, r, fill, opacity = 1) {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" opacity="${f(opacity)}"/>`;
}

export function group(x, y, scale, inner, rotate = 0) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rotate)}) scale(${Math.round(scale * 1000) / 1000})">${inner}</g>`;
}

// Mirrors a drawing around x = 0 when side is -1.
export function mirror(side, inner) {
  return `<g transform="scale(${side} 1)">${inner}</g>`;
}

// A hill: a smooth line through the control heights, closed below the screen.
export function ridge(W, H, ys, fill, o = {}) {
  const pts = [];
  const n = ys.length - 1;
  const span = W + 80;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const u = (1 - Math.cos(t * Math.PI)) / 2;
      pts.push([-40 + (span * (i + t)) / n, ys[i] + (ys[i + 1] - ys[i]) * u]);
    }
  }
  pts.push([W + 40, ys[n]], [W + 40, H + 40], [-40, H + 40]);
  return poly(pts, fill, { amp: 1.3, c: 's3', ...o });
}

// A full-screen sky gradient. Stops: [[offset, colour], …].
export function sky(W, H, stops) {
  const id = `spz-sky-${++gradientId}`;
  const list = stops.map(([at, colour]) => `<stop offset="${at}" stop-color="${colour}"/>`).join('');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${list}</linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}

export function rope(x1, y1, x2, y2) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  let twist = '';
  for (let t = 4; t < len - 3; t += 6) {
    const x = x1 + ux * t;
    const y = y1 + uy * t;
    twist += `M${f(x - uy * 2.6 - ux * 2.4)} ${f(y + ux * 2.6 - uy * 2.4)}L${f(x + uy * 2.6 + ux * 2.4)} ${f(y - ux * 2.6 + uy * 2.4)}`;
  }
  const d = `M${x1} ${y1}L${x2} ${y2}`;
  return `<g class="s1">${line(d, '#80562c', 8)}${line(d, '#e0b574', 5.6)}${line(twist, '#a87840', 1.6)}</g>`;
}

// A tapered limb from one joint to another, with optional stripes.
export function limb([x1, y1], [x2, y2], w1, w2, colour, stripe) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const at = (t, side) => {
    const w = ((w1 + (w2 - w1) * t) / 2) * side;
    return [x1 + (x2 - x1) * t + nx * w, y1 + (y2 - y1) * t + ny * w];
  };
  let out = poly([at(0, 1), at(1, 1), at(1, -1), at(0, -1)], colour, { amp: 0.6, step: 10 });
  if (stripe) {
    [0.28, 0.6].forEach((t) => {
      out += poly([at(t, 1), at(t + 0.16, 1), at(t + 0.16, -1), at(t, -1)], stripe, { amp: 0.3, c: '' });
    });
  }
  return out;
}
