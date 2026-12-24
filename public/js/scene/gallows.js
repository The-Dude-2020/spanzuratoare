// Gallows and rig. Coordinates: hook at (0, 0), y grows down.
import { poly, oval, line, rope } from './paper.js';

export const GROUND = 450;
export const BAR = { y: 52, half: 122 };
// The man hangs this far below his own coordinates, so that the hat clears the bar.
export const DROP = 48;
export const ROPE_END = { x: 52, y: 248 };

export function gallows(h, look) {
  const { wood, dark } = look;
  const grain = (d) => line(d, 'rgba(60,30,10,.28)', 2);
  const nail = (x, y) => oval(x, y, 4, 4, '#4b4650') + oval(x - 1, y - 1, 1.4, 1.4, '#b9b4c2', { c: '' });
  let out = poly([[-176, 372], [-138, 446], [-154, 453], [-188, 394]], dark)
    + poly([[-196, 372], [-232, 448], [-216, 453], [-186, 394]], dark);
  out += poly([[-202, -28], [-172, -30], [-169, 454], [-201, 456]], wood, { c: 's2' });
  out += grain('M-192 30C-189 80 -194 130 -191 180M-181 150C-179 220 -183 260 -180 330M-191 270v100M-180 20v70');
  out += oval(-184, 215, 4, 9, dark, { c: '' });
  out += poly([[-174, 74], [-174, 112], [-91, -6], [-124, -6]], dark, { c: 's2' });
  out += poly([[-222, -34], [42, -31], [50, -18], [41, -2], [-222, -3]], wood, { c: 's2' });
  out += grain('M-150 -22C-100 -25 -60 -18 -20 -22M-211 -12h56M-84 -11h70M14 -24h20');
  out += nail(-186, -17) + nail(-112, -18) + nail(-166, 86) + nail(-186, 382);
  out += oval(0, -1, 7, 6, '#565160') + line('M0 2a7 7 0 1 0 .1 0', '#565160', 4);
  return out + (look.decor?.(h) ?? '');
}

// The short rope from the hook to the ring. The engine stretches it to lower the man.
export function hookRope() {
  return rope(0, 2, 0, 40);
}

// Ring, spreader bar and the two long ropes. They never come near the neck.
export function rig() {
  const end = ROPE_END.y + DROP;
  let out = rope(0, 36, -BAR.half, BAR.y) + rope(0, 36, BAR.half, BAR.y);
  out += oval(0, 37, 8, 8, '#8a6134');
  out += rope(-BAR.half, BAR.y, -ROPE_END.x, end) + rope(BAR.half, BAR.y, ROPE_END.x, end);
  out += poly([[-138, 46], [138, 45], [137, 60], [-137, 61]], '#a9693a', { c: 's2' });
  return out + oval(-BAR.half, 53, 6, 6, '#d9ac6c') + oval(BAR.half, 53, 6, 6, '#d9ac6c');
}
