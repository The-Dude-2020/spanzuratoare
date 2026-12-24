import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, sceneContext, BOX } from '../public/js/scene/layout.js';
import { BAR, ROPE_END, DROP, GROUND } from '../public/js/scene/gallows.js';
import * as man from '../public/js/scene/man.js';

// Screen size and the free area that the page leaves for the scene.
const SCREENS = [
  [1366, 768, { x: 0, y: 8, width: 826, height: 752 }],
  [390, 844, { x: 0, y: 50, width: 390, height: 480 }],
  [360, 640, { x: 0, y: 50, width: 360, height: 310 }],
  [844, 390, { x: 0, y: 8, width: 414, height: 374 }],
];

test('gallows and man stay inside the safe area', () => {
  for (const [W, H, safe] of SCREENS) {
    const { s, cx, oy } = layout(W, H, safe);
    assert.ok(cx + BOX.left * s >= safe.x - 0.5, `${W}x${H} left`);
    assert.ok(cx + BOX.right * s <= safe.x + safe.width + 0.5, `${W}x${H} right`);
    assert.ok(oy + BOX.top * s >= safe.y - 0.5, `${W}x${H} top`);
    assert.ok(oy + BOX.bottom * s <= safe.y + safe.height + 0.5, `${W}x${H} bottom`);
  }
});

test('the man stays large on small screens', () => {
  for (const [W, H, safe] of SCREENS) {
    const headWidth = 148 * layout(W, H, safe).s;
    assert.ok(headWidth >= 85, `${W}x${H}: ${headWidth.toFixed(0)} px`);
  }
});

test('keepIn holds a prop away from both edges of the safe area', () => {
  const ctx = sceneContext(layout(390, 844, SCREENS[1][2]), []);
  assert.equal(ctx.keepIn(1000, 30), 390 - 42);
  assert.equal(ctx.keepIn(-50, 30), 42);
});

test('the rope never comes near the neck', () => {
  const end = ROPE_END.y + DROP;
  // Neck height: from the mouth to the collar.
  for (let y = 200 + DROP; y <= man.HEAD_CHIN + DROP + 8; y++) {
    const x = BAR.half + (ROPE_END.x - BAR.half) * ((y - BAR.y) / (end - BAR.y));
    assert.ok(x >= 45, `rope at x=${x.toFixed(0)}, y=${y}`);
  }
});

test('a head without a body rests on the strap, and there is no big gap below', () => {
  const overlap = man.HEAD_CHIN + man.HEAD_REST - man.BELT_TOP;
  assert.ok(overlap >= 0 && overlap <= 6, `overlap ${overlap}`);
  const gap = GROUND - (man.SOLE + DROP);
  assert.ok(gap > 10 && gap <= 35, `gap ${gap}`);
});

test('the face follows the number of misses', () => {
  const { calm, worried, sweating, dizzy } = man.FACE;
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(man.faceFor), [calm, calm, calm, worried, worried, sweating, dizzy]);
});

test('each miss adds one build step', () => {
  const steps = new Set(Object.values(man.PARTS).map((p) => p.step));
  assert.deepEqual([...steps].sort(), [0, 1, 2, 3, 4, 5, 6]);
});
