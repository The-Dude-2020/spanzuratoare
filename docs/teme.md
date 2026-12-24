# How to write a theme

A theme is one file: `public/js/scene/themes/<id>.js`, with `export default { … }`.
Add it to `themes/index.js` in menu order. Change no engine file. Read `munte.js` and `halloween.js` first.

## What a theme exports
- `id`, `name` (Romanian, comma-below ș ț).
- `palette`: `--ink --card --key --key-text --key-hit --key-miss --accent --accent-text --title --title-outline`, as `#rrggbb`.
  Text pairs need 4.5:1: ink/card, key-text/key, key-text/key-miss, white/key-hit, accent-text/accent, title/title-outline.
- `gallows`: `{ wood, dark, decor?(h) }`. `decor` draws snow, webs, lanterns or ground props at the foot.
- `man`: colours `skin, hair?, brow?, sleeve, sleeveStripe?, mitten, cuff?, leg, legStripe?, boot, bootTrim?`,
  `harness?: { strap, back, stitch, buckle, width }`, and drawings `hat(h)`, `torso(h)`, `print?(h)`, `scarf(h)`.
- `particles`: `{ motion: 'fall'|'rise'|'float', count, colors, size: [min, max], speed: [min, max], sway, turn?, shape?(h, r, colour) }`.
  Speed is in px/s. `turn: false` keeps every particle upright. `shape` draws one particle around (0, 0), without shadow class (`c: ''`).
- `confetti?`: list of colours for the win.
- `scene(ctx)`: returns the background markup, or `[back, front]`. Sprites are drawn between the two.

## Helpers (`h`, or import from `../paper.js`)
Each returns an SVG string. Options `o`: `amp` (edge jitter), `step`, `c` (shadow `s1` default, `s2`, `s3`, `''`), `a` (attributes).
- `h.poly(points, fill, o)`: `h.poly([[0, 0], [20, 0], [10, -18]], '#d8483f')`
- `h.oval(cx, cy, rx, ry, fill, o)`: `h.oval(0, -30, 38, 34, '#fff', { c: 's2' })`
- `h.rect(x, y, w, hh, fill, o)`: `h.rect(-13, -42, 26, 42, '#5b7a52')`
- `h.line(d, stroke, width, attrs)`: `h.line('M0 0L30 -12', '#6b4a35', 4)`
- `h.dot(x, y, r, fill, opacity)`: `h.dot(40, 60, 1.5, '#fff', 0.8)`
- `h.group(x, y, scale, inner, rotate)`: `h.group(cx, gy, s, drawing)`
- `h.mirror(side, inner)`: `h.mirror(-1, drawing)`
- `h.ridge(W, H, heights, fill, o)`: `h.ridge(W, H, [hz - 40, hz - 60, hz - 30], '#e3f0fb')`
- `h.sky(W, H, stops)`: `h.sky(W, H, [[0, '#6fbbe8'], [1, '#d9f1fb']])`
- `h.rnd(a, b)`: seeded random. Never use `Math.random`.
- `h.limb(from, to, w1, w2, colour, stripe)`, `h.rope(x1, y1, x2, y2)`.
- `../props.js`: `mountain`, `pine`, `house`, `cloud(fill)` with `CLOUD_BOX`.

## Coordinates
- `scene(ctx)` works in CSS pixels. `ctx`: `W, H, s` (scale), `cx` (hook x), `oy` (hook y), `gy` (ground), `hz` (horizon),
  `narrow` (phone portrait), `safe`, `keepIn(x, halfWidth)`, `sprite(spec)`, `h`, `rnd`.
- Scale props near the man by `s`. He covers about `cx ± 130 * s`. The post is at `cx - 186 * s`.
- Put edge props through `keepIn`. Keep them small on `narrow`.
- `gallows.decor`: scene units, hook at (0, 0), y down. Beam x -222…50, y -34…-3. Post x -202…-170. Ground y 450.
- `man` drawings: head centre (0, 166), radius 74 × 61. Hat brim near y 100…130, hat drawn 9 units up.
  Torso y 212…313. Belt y 250. Scarf or collar y 212…276. Soles y 373. Keep the neck free of rope or cord shapes.

## Sprites (moving scenery)
`sprite({ x, y, scale, box: [x, y, w, h], markup, above, motion })`. `markup` is around (0, 0), `box` covers it.
`above: true` draws over `front`. `motion`: `driftX`, `bobY`, `sway` (degrees), `squash`, `pulse` (opacity), each `[amount, seconds]`.
Use few sprites (at most about 8). Put static things in `back` or `front`.

## Rules
Own characters only. No religious symbols, blood, skull text or caricature. No emoji. No external files or fonts.

## Look at it
1. Start the game with `npm start`.
2. Open the menu and select the theme. Play a won game and a lost game.
3. Check 1366x768, 390x844, 360x640 and 844x390.

## Checklist
- [ ] `node --test` passes.
- [ ] Empty harness, head only and full man look right. The hat does not hide the eyes.
- [ ] Dizzy stars, win dance and particles are visible against the background.
- [ ] No prop touches the screen edge or covers the man.
