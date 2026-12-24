// Places the gallows and the man inside the free area given by the page.
import { GROUND } from './gallows.js';

// The space that gallows and man need, in scene units around the hook.
export const BOX = { left: -234, right: 146, top: -46, bottom: 466 };
const MAX_SCALE = 1.5;

export function layout(W, H, safe) {
  const area = safe ?? { x: 0, y: 0, width: W, height: H };
  const boxW = BOX.right - BOX.left;
  const boxH = BOX.bottom - BOX.top;
  const s = Math.max(0.1, Math.min(area.width / boxW, area.height / boxH, MAX_SCALE));
  const cx = area.x + area.width / 2 - ((BOX.left + BOX.right) / 2) * s;
  const narrow = W < 700 && H > W;
  // Spare height goes mostly to the sky, so the ground stays low.
  const oy = area.y + (area.height - boxH * s) * (narrow ? 0.85 : 0.6) - BOX.top * s;
  const gy = oy + GROUND * s;
  return { W, H, s, cx, oy, gy, hz: gy - 62 * s, safe: area, narrow };
}

// What a theme's scene() receives, without the drawing helpers.
export function sceneContext(geo, sprites) {
  const { safe } = geo;
  return {
    ...geo,
    sprite: (spec) => sprites.push(spec),
    // Keeps a prop of this half width away from the edges of the free area.
    keepIn: (x, half) => Math.max(safe.x + half + 12, Math.min(x, safe.x + safe.width - half - 12)),
  };
}
