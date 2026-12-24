import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as h from '../public/js/scene/paper.js';
import * as man from '../public/js/scene/man.js';
import { gallows } from '../public/js/scene/gallows.js';
import { layout, sceneContext } from '../public/js/scene/layout.js';
import { THEMES, getTheme } from '../public/js/scene/themes/index.js';

const ORDER = ['munte', 'halloween', 'craciun', 'paste', 'anul-chinezesc', 'basm', 'furtuna'];
const PALETTE = ['--ink', '--card', '--key', '--key-text', '--key-hit', '--key-miss', '--accent', '--accent-text', '--title', '--title-outline'];
const PAIRS = [['--ink', '--card'], ['--key-text', '--key'], ['--key-text', '--key-miss'], ['#ffffff', '--key-hit'], ['--accent-text', '--accent'], ['--title', '--title-outline']];

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const clean = (markup, what) => assert.doesNotMatch(markup, /NaN|undefined|Infinity|\[object/, what);

test('themes are listed in menu order with a unique id and a name', () => {
  const ids = THEMES.map((t) => t.id);
  assert.deepEqual(ids, ORDER.filter((id) => ids.includes(id)));
  assert.ok(THEMES.every((t) => t.name));
  assert.equal(getTheme('no-such-theme'), THEMES[0]);
});

for (const theme of THEMES) {
  test(`${theme.id}: palette has every property with readable contrast`, () => {
    for (const name of PALETTE) assert.match(theme.palette[name] ?? '', /^#[0-9a-f]{6}$/i, name);
    for (const [fg, bg] of PAIRS) {
      const ratio = contrast(theme.palette[fg] ?? fg, theme.palette[bg]);
      assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}`);
    }
  });

  test(`${theme.id}: gallows and costume draw clean markup`, () => {
    clean(gallows(h, theme.gallows), 'gallows');
    const look = theme.man;
    for (const state of Object.values(man.FACE)) clean(man.head(look, state), `head ${state}`);
    for (const side of [-1, 1]) clean(man.arm(look, side) + man.leg(look, side), 'limbs');
    clean(man.torso(look) + man.scarf(look) + man.belt(look) + man.beltBack(look) + man.tag(look) + man.lids(look), 'body');
    assert.ok(look.hat && look.torso && look.scarf);
  });

  test(`${theme.id}: scene and particles draw on every screen`, () => {
    for (const [W, H] of [[1366, 768], [390, 844], [360, 640], [844, 390]]) {
      const sprites = [];
      const drawn = theme.scene({ ...sceneContext(layout(W, H), sprites), h, rnd: h.rnd });
      clean([drawn].flat().join(''), `scene ${W}x${H}`);
      for (const sprite of sprites) {
        clean(sprite.markup, 'sprite');
        assert.ok([sprite.x, sprite.y, ...sprite.box].every(Number.isFinite), 'sprite position');
      }
    }
    assert.ok(['fall', 'rise', 'float'].includes(theme.particles.motion));
    assert.ok(theme.particles.colors.length > 0);
  });
}

test('the engine never names a theme', async () => {
  for (const file of ['index', 'man', 'gallows', 'layout', 'paper']) {
    const source = await readFile(new URL(`../public/js/scene/${file}.js`, import.meta.url), 'utf8');
    for (const id of ORDER) assert.ok(!source.includes(`'${id}'`), `${file}.js names ${id}`);
  }
});
