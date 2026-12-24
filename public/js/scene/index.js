// Scene engine. The background is static SVG. Everything that moves is its own layer,
// so one animation loop changes only transforms and opacity.
import * as h from './paper.js';
import { layout, sceneContext } from './layout.js';
import { gallows, hookRope, rig, GROUND, DROP } from './gallows.js';
import * as man from './man.js';
import { getTheme } from './themes/index.js';

const LAND = GROUND - (man.SOLE + DROP);
const RESIZE_WAIT = 160;
const MAX_PIXELS = 4e6;
const PAD = 40; // Room for shadows and for parts that leave their box.
const CONFETTI = ['#e0454f', '#f0b429', '#2e9c9a', '#4f9d4c', '#8b4fc4', '#ffffff'];

const CSS = `
.spz{position:absolute;inset:0;overflow:hidden;pointer-events:none;user-select:none;contain:strict;isolation:isolate}
.spz div{position:absolute;left:0;top:0}
.spz svg,.spz canvas{position:absolute;left:0;top:0;display:block;overflow:visible}
.spz .lyr{will-change:transform,opacity}
.spz .s1{filter:drop-shadow(1px 2px 1.2px rgba(25,18,45,.30))}
.spz .s2{filter:drop-shadow(2px 4px 3px rgba(25,18,45,.34))}
.spz .s3{filter:drop-shadow(0 -3px 6px rgba(25,18,45,.24))}
.spz text{font-family:Ubuntu,"Trebuchet MS",system-ui,sans-serif}
`;

let grainUrl = '';
function grain() {
  if (grainUrl) return grainUrl;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 220;
  const g = canvas.getContext('2d');
  const image = g.createImageData(220, 220);
  h.reseed(3);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data.set([90, 70, 50, h.rnd() * h.rnd() * 36], i);
  }
  g.putImageData(image, 0, 0);
  g.lineWidth = 0.7;
  for (let i = 0; i < 260; i++) {
    const x = h.rnd(0, 220);
    const y = h.rnd(0, 220);
    g.strokeStyle = `rgba(90,70,50,${h.rnd(0.03, 0.09)})`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + h.rnd(-7, 7), y + h.rnd(-7, 7));
    g.stroke();
  }
  grainUrl = canvas.toDataURL();
  return grainUrl;
}

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
// Overshoots once: used when a new part pops onto the man.
const popScale = (t) => (t >= 1 ? 1 : t <= 0 ? 0.2 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);

function div(parent, className = '') {
  const el = document.createElement('div');
  if (className) el.className = className;
  parent?.append(el);
  return el;
}

function draw(parent, box, s, markup, pad = 0) {
  const [x, y, w, hh] = box;
  parent.innerHTML = `<svg width="${w * s}" height="${hh * s}" viewBox="${x} ${y} ${w} ${hh}">${markup}</svg>`;
  bake(parent, [x - pad, y - pad, w + 2 * pad, hh + 2 * pad], s, markup, pad);
}

const SHADOW = (id, dx, dy, blur, alpha) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%">`
  + `<feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${blur}" flood-color="rgb(25,18,45)" flood-opacity="${alpha}"/></filter>`;
const PICTURE_DEFS = `<defs>${SHADOW('f1', 1, 2, 1.2, 0.3)}${SHADOW('f2', 2, 4, 3, 0.34)}${SHADOW('f3', 0, -3, 6, 0.24)}</defs>`
  + '<style>.s1{filter:url(#f1)}.s2{filter:url(#f2)}.s3{filter:url(#f3)}'
  + 'text{font-family:Ubuntu,"Trebuchet MS",system-ui,sans-serif}</style>';

// Some browsers compute every paper shadow again on each frame. A finished picture only moves.
async function bake(parent, [x, y, w, hh], s, markup, pad) {
  const svg = parent.firstChild;
  // Large sharp screens get fewer pixels per picture, or the memory use explodes.
  const room = Math.max(1, Math.sqrt(MAX_PIXELS / (window.innerWidth * window.innerHeight)));
  const k = s * Math.min(2, window.devicePixelRatio || 1, room);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * k);
  canvas.height = Math.ceil(hh * k);
  const picture = new Image();
  picture.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="${x} ${y} ${canvas.width / k} ${canvas.height / k}">${PICTURE_DEFS}${markup}</svg>`)}`;
  try {
    await picture.decode();
    if (parent.firstChild !== svg || !parent.isConnected) return;
    canvas.getContext('2d').drawImage(picture, 0, 0);
  } catch {
    return; // The drawing itself stays.
  }
  Object.assign(canvas.style, { left: `${-pad * s}px`, top: `${-pad * s}px`, width: `${canvas.width / k * s}px`, height: `${canvas.height / k * s}px` });
  svg.replaceWith(canvas);
}

// A layer for a box in scene units, turning around a pivot.
function layer(parent, box, s, pivot, markup) {
  const el = div(parent, 'lyr');
  const [x, y, w, hh] = box;
  Object.assign(el.style, {
    left: `${x * s}px`, top: `${y * s}px`, width: `${w * s}px`, height: `${hh * s}px`,
    transformOrigin: `${(pivot[0] - x) * s}px ${(pivot[1] - y) * s}px`,
  });
  draw(el, box, s, markup, PAD);
  return el;
}

export function createScene(element, { theme: themeId } = {}) {
  let theme = getTheme(themeId);
  let safe = null;
  let misses = 0;
  let mode = 'play';
  let modeAt = 0;
  let winFrom = 0;
  let joltAt = -100;
  let restAt = -100;
  const popAt = {};
  let clock = 0;
  let last = null;
  let phase = 0;
  let amp = 3.3;
  let raf = 0;
  let resizeTimer = 0;
  let view = null;
  let destroyed = false;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  if (getComputedStyle(element).position === 'static') element.style.position = 'relative';
  const root = div(element, 'spz');
  root.setAttribute('aria-hidden', 'true');

  function build() {
    clearTimeout(resizeTimer);
    const W = root.clientWidth;
    const H = root.clientHeight;
    if (!W || !H || destroyed) return;
    const geo = layout(W, H, safe);
    const { s, cx, oy, gy } = geo;
    const look = theme.man;
    const stage = document.createDocumentFragment();

    const sprites = [];
    h.reseed(11);
    const drawn = theme.scene({ ...sceneContext(geo, sprites), h, rnd: h.rnd });
    const [back, front] = Array.isArray(drawn) ? drawn : [drawn, ''];

    const flat = (markup) => { const el = div(stage, 'lyr'); draw(el, [0, 0, W, H], 1, markup); return el; };
    const spriteLayer = (spec) => {
      const scale = spec.scale ?? 1;
      const holder = div(stage);
      holder.style.left = `${spec.x}px`;
      holder.style.top = `${spec.y}px`;
      return { el: layer(holder, spec.box, scale, [0, 0], spec.markup), motion: spec.motion ?? {} };
    };
    flat(back);
    const moving = sprites.filter((spec) => !spec.above).map(spriteLayer);
    if (front) flat(front);
    moving.push(...sprites.filter((spec) => spec.above).map(spriteLayer));

    h.reseed(99);
    const post = div(stage, 'lyr');
    draw(post, [-cx / s, -oy / s, W / s, H / s], s, gallows(h, theme.gallows));

    const shadow = div(stage, 'lyr');
    Object.assign(shadow.style, {
      left: `${cx - 80 * s}px`, top: `${gy - 9 * s}px`, width: `${160 * s}px`, height: `${22 * s}px`,
      borderRadius: '50%', background: 'rgba(29,36,80,.22)',
    });

    const swing = div(stage, 'lyr');
    swing.style.left = `${cx}px`;
    swing.style.top = `${oy}px`;
    h.reseed(17);
    const hook = layer(swing, [-12, -4, 24, 50], s, [0, 2], hookRope());
    const rigging = layer(swing, [-145, 20, 290, 290], s, [0, 40], rig());
    const hanger = div(swing);
    hanger.style.top = `${DROP * s}px`;
    // The back strap sits behind everything he wears.
    const strapBack = layer(hanger, man.PARTS.belt.box, s, [0, 250], man.beltBack(look));
    const tag = layer(hanger, [-30, 260, 60, 80], s, [0, 266], man.tag(look));
    const body = div(hanger, 'lyr');
    body.style.transformOrigin = `0 ${man.SOLE * s}px`;
    const parts = {};
    for (const [name, part] of Object.entries(man.PARTS)) parts[name] = layer(body, part.box, s, part.pivot, '');
    const lids = layer(body, man.PARTS.head.box, s, man.PARTS.head.pivot, '');
    const stars = [0, 1, 2].map(() => layer(body, [-16, -16, 32, 32], s, [0, 0], man.star()));

    const particles = buildParticles(stage, W, H);
    const confetti = div(stage);
    const paper = div(stage);
    Object.assign(paper.style, { width: `${W}px`, height: `${H}px`, backgroundImage: `url(${grain()})` });

    const holder = div();
    holder.style.transformOrigin = '0 0';
    holder.append(stage);
    view = { geo, holder, moving, shadow, swing, hook, rigging, strapBack, tag, body, parts, lids, stars, particles, confetti, pieces: [], drawn: {} };
    paint();
    render();
    // Swapped in only when fully posed, so a rebuild does not flash.
    root.replaceChildren(holder);
  }

  function buildParticles(stage, W, H) {
    const spec = theme.particles;
    if (!spec?.count || reduced.matches) return [];
    h.reseed(5);
    const float = spec.motion === 'float';
    return [0, 1].map((sheet) => {
      let markup = '';
      for (let i = sheet; i < spec.count; i += 2) {
        const x = h.rnd(0, W);
        const y = h.rnd(0, H);
        const r = h.rnd(...spec.size);
        const colour = spec.colors[i % spec.colors.length];
        const one = spec.shape ? spec.shape(h, r, colour) : h.dot(0, 0, r, colour, h.rnd(0.55, 0.95));
        const turn = spec.turn === false ? 0 : h.rnd(0, 360);
        // A wrapping sheet holds two copies, one screen apart.
        for (const dy of float ? [0] : [0, H]) markup += h.group(x, y + dy, 1, one, turn);
      }
      const el = div(stage, 'lyr');
      draw(el, [0, 0, W, float ? H : H * 2], 1, markup);
      return { el, speed: h.rnd(...spec.speed) * (sheet ? 1.25 : 0.85), sheet, H };
    });
  }

  // The timeline of a win. A man with half his parts or more is lowered; otherwise he hops in.
  function winning() {
    if (mode !== 'won') return null;
    const t = reduced.matches ? 100 : clock - modeAt;
    const lowered = winFrom >= 3;
    const landed = lowered ? 1.5 : 1.7;
    return { t, lowered, landed, dance: t - landed };
  }

  // Redraws the parts whose content depends on the state.
  function paint() {
    if (!view) return;
    const win = winning();
    const count = win && (win.lowered || win.t > 0.3) ? 6 : misses;
    const state = win ? man.FACE.happy : mode === 'lost' ? man.FACE.dizzy : man.faceFor(misses);
    const look = theme.man;
    const redraw = (el, box, name, value, markup) => {
      if (view.drawn[name] === value) return;
      view.drawn[name] = value;
      h.reseed(4242 + name.length * 71 + name.charCodeAt(name.length - 1));
      draw(el, box, view.geo.s, markup(), PAD);
    };
    const makers = {
      legL: () => man.leg(look, -1), legR: () => man.leg(look, 1), torso: () => man.torso(look), belt: () => man.belt(look),
      armL: () => man.arm(look, -1), armR: () => man.arm(look, 1), scarf: () => man.scarf(look), head: () => man.head(look, state),
    };
    for (const [name, part] of Object.entries(man.PARTS)) {
      redraw(view.parts[name], part.box, name, name === 'head' ? state : 0, makers[name]);
      view.parts[name].style.display = count >= part.step ? '' : 'none';
    }
    redraw(view.lids, man.PARTS.head.box, 'lids', 0, () => man.lids(look));
    view.count = count;
    view.face = state;
  }

  function render() {
    if (!view) return;
    const still = reduced.matches;
    const t = still ? 0 : clock;
    const { s, W, cx } = view.geo;
    const win = winning();
    const lost = mode === 'lost';
    if (win && !win.lowered && win.t > 0.3 && view.count !== 6) paint();

    const jolt = t - joltAt;
    const shaking = !still && jolt > 0 && jolt < 4;
    const shake = shaking ? Math.exp(-jolt * 1.3) * Math.sin(jolt * 9) : 0;
    const settle = win ? 1 - ease(win.t / (win.lowered ? 1.2 : 0.3)) : 1;
    const angle = still ? 0 : (amp * Math.sin(phase) + 3.4 * shake) * settle;
    const lag = still ? 0 : amp * (Math.sin(phase - 0.64) - Math.sin(phase)) * 1.5 * settle;
    const bounce = shaking ? 7 * Math.exp(-jolt * 3) * Math.sin(jolt * 17) : 0;
    view.swing.style.transform = `rotate(${angle.toFixed(3)}deg) translateY(${(bounce * s).toFixed(2)}px)`;

    // Where the rig and the man are, in scene units.
    let rigY = 0;
    let rigAlpha = 1;
    const pose = { x: 0, y: 0, tilt: 0, sx: 1, sy: 1, armL: 0, armR: 0, reach: 1, legL: lag, legR: lag, head: 0 };
    let confettiAt = -1;
    if (win) {
      const d = win.dance;
      if (win.lowered) {
        const down = ease((win.t - 0.4) / 0.9);
        pose.y = LAND * down;
        rigY = LAND * down - 80 * ease(d / 0.6);
        rigAlpha = 1 - ease((d - 0.1) / 0.4);
      } else {
        const way = ease((win.t - 0.3) / (win.landed - 0.3));
        pose.x = ((W - cx) / s + 160) * (1 - way);
        pose.y = LAND - (way < 1 ? Math.abs(Math.sin(way * Math.PI * 3)) * 60 : 0);
        pose.tilt = way < 1 ? -7 * Math.sin(way * Math.PI * 3) : 0;
        rigY = -80 * ease(win.t / 0.4);
        rigAlpha = 1 - ease(win.t / 0.35);
      }
      const up = ease(d / 0.3);
      // Longer and not fully upright, so the hands stay visible beside the big head.
      pose.armL = 66 * up;
      pose.armR = -66 * up;
      pose.reach = 1 + 0.22 * up;
      if (!still && d > 0) {
        // Three seconds of dancing, then a calm little bob.
        const energy = 1 - 0.8 * ease(d - 3);
        const beat = d * Math.PI * 2.1;
        const hop = Math.abs(Math.sin(beat));
        pose.y = LAND - hop * 34 * energy;
        const squash = Math.max(0, 1 - hop * 4) * 0.1 * energy;
        pose.sx = 1 + squash;
        pose.sy = 1 - squash;
        pose.tilt = Math.sin(beat) * 7 * energy;
        pose.head = -Math.sin(beat) * 9 * energy;
        pose.armL += Math.sin(beat * 2) * 22 * energy;
        pose.armR += Math.sin(beat * 2) * 22 * energy;
        pose.legL = Math.max(0, Math.sin(beat)) * 26 * energy;
        pose.legR = Math.min(0, Math.sin(beat)) * 26 * energy;
        confettiAt = d;
      }
    } else if (lost && !still) {
      pose.head = 8 * Math.sin(t * 3);
      pose.armL = -14 + 8 * Math.sin(t * 4);
      pose.armR = 14 + 8 * Math.sin(t * 4 + 1);
    }

    view.hook.style.transform = `scaleY(${(38 + Math.max(rigY, -30)) / 38})`;
    view.hook.style.opacity = rigAlpha;
    const lowered = `translateY(${rigY * s}px)`;
    view.rigging.style.transform = lowered;
    view.rigging.style.opacity = rigAlpha;
    view.body.style.transform = `translate(${pose.x * s}px,${pose.y * s}px) rotate(${pose.tilt}deg) scale(${pose.sx},${pose.sy})`;

    // The harness stays with the rig while the man moves.
    view.strapBack.style.transform = lowered;
    view.strapBack.style.opacity = rigAlpha;
    view.tag.style.transform = `${lowered} rotate(${still ? 0 : 7 * Math.sin(t * 2.1) + 10 * shake}deg)`;
    view.tag.style.display = view.count === 0 && !win ? '' : 'none';
    view.parts.belt.style.transform = `translateY(${(rigY - (win ? pose.y : 0)) * s}px)`;
    view.parts.belt.style.opacity = rigAlpha;

    const rest = view.count < 2 ? man.HEAD_REST : still ? 0 : man.HEAD_REST * (1 - ease((t - restAt) / 0.25));
    const set = (name, rotate, dy = 0, size = 1) => {
      const scale = size * (still ? 1 : popScale((t - (popAt[name] ?? -100)) / 0.45));
      view.parts[name].style.transform = `translateY(${dy * s}px) rotate(${rotate}deg) scale(${scale})`;
    };
    set('legL', pose.legL);
    set('legR', pose.legR);
    set('torso', 0);
    set('scarf', 0);
    set('armL', pose.armL, 0, pose.reach);
    set('armR', pose.armR, 0, pose.reach);
    set('head', pose.head, rest);
    view.lids.style.transform = view.parts.head.style.transform;
    const blink = !still && view.face < man.FACE.dizzy && view.count > 0 && t % 4.6 > 4.45;
    view.lids.style.opacity = blink ? 1 : 0;

    view.stars.forEach((star, i) => {
      const a = (still ? 0 : t * 3.2) + (i * Math.PI * 2) / 3;
      star.style.display = lost ? '' : 'none';
      star.style.transform = `translate(${Math.cos(a) * 92 * s}px,${(76 + Math.sin(a) * 17 + rest) * s}px) rotate(${a * 40}deg)`;
    });

    // The shadow follows the man and shrinks when he is high.
    const high = clamp((LAND - pose.y) / 100);
    view.shadow.style.transform = `translateX(${(pose.x - angle * 4.5) * s}px) scale(${1 - high * 0.3})`;
    view.shadow.style.opacity = view.count > 0 ? 1 : 0.45;

    for (const { el, motion } of view.moving) {
      const wave = ([, period], shift = 0) => Math.sin((t * Math.PI * 2) / period + shift);
      const x = motion.driftX ? motion.driftX[0] * wave(motion.driftX) : 0;
      const y = motion.bobY ? motion.bobY[0] * wave(motion.bobY, 1) : 0;
      const turn = motion.sway ? motion.sway[0] * wave(motion.sway) : 0;
      const flat = motion.squash ? 1 - motion.squash[0] * Math.abs(wave(motion.squash)) : 1;
      el.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg) scaleY(${flat})`;
      if (motion.pulse) el.style.opacity = 1 - motion.pulse[0] * (0.5 + 0.5 * wave(motion.pulse));
    }

    for (const p of view.particles) {
      const spec = theme.particles;
      const x = Math.sin(t * 0.7 + p.sheet * 2) * spec.sway;
      let y;
      if (spec.motion === 'float') {
        y = Math.sin(t * p.speed * 0.05 + p.sheet * 3) * spec.sway;
        p.el.style.opacity = 0.55 + 0.45 * Math.sin(t * 1.7 + p.sheet * Math.PI);
      } else {
        const run = (t * p.speed) % p.H;
        y = spec.motion === 'rise' ? -run : run - p.H;
      }
      p.el.style.transform = `translate3d(${x}px,${y}px,0)`;
    }

    renderConfetti(confettiAt);
  }

  function renderConfetti(since) {
    const { s, cx, oy } = view.geo;
    if (since < 0 || since > 3.6) {
      if (view.pieces.length) {
        view.confetti.replaceChildren();
        view.pieces = [];
      }
      return;
    }
    if (!view.pieces.length) {
      const colours = theme.confetti ?? CONFETTI;
      h.reseed(77);
      view.pieces = Array.from({ length: 48 }, (_, i) => {
        const el = div(view.confetti, 'lyr');
        Object.assign(el.style, { width: `${9 * s}px`, height: `${13 * s}px`, background: colours[i % colours.length] });
        return { el, vx: h.rnd(-190, 190), vy: h.rnd(-420, -130), spin: h.rnd(-500, 500), flip: h.rnd(4, 11) };
      });
    }
    for (const { el, vx, vy, spin, flip } of view.pieces) {
      const x = cx + vx * since * s;
      const y = oy + (230 + vy * since + 200 * since * since) * s;
      el.style.transform = `translate(${x}px,${y}px) rotate(${spin * since}deg) scaleY(${Math.cos(flip * since)})`;
      el.style.opacity = clamp(3.6 - since);
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    const lost = mode === 'lost';
    amp += ((lost ? 9 : 3.3) - amp) * Math.min(1, dt * 2.5);
    phase += (dt * Math.PI * 2) / (lost ? 2.6 : 3.7);
    render();
  }

  // Runs the loop only when there is something to animate and someone to see it.
  function run() {
    cancelAnimationFrame(raf);
    raf = 0;
    last = null;
    if (!destroyed && !document.hidden && !reduced.matches) raf = requestAnimationFrame(frame);
  }

  function buildSoon() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, RESIZE_WAIT);
  }

  const observer = new ResizeObserver(() => {
    if (!view) build();
    else if (root.clientWidth !== view.geo.W || root.clientHeight !== view.geo.H) {
      // Until the rebuild, the old picture stretches to cover the new size.
      const fit = Math.max(root.clientWidth / view.geo.W, root.clientHeight / view.geo.H);
      view.holder.style.transform = `scale(${fit})`;
      buildSoon();
    }
  });
  const onMotion = () => { build(); run(); };
  document.addEventListener('visibilitychange', run);
  reduced.addEventListener('change', onMotion);

  function reset() {
    misses = 0;
    mode = 'play';
    joltAt = restAt = -100;
    for (const name of Object.keys(popAt)) delete popAt[name];
    amp = 3.3;
    paint();
    render();
  }

  build();
  observer.observe(root);
  run();

  return {
    setTheme(id) {
      const next = getTheme(id);
      if (next === theme) return;
      theme = next;
      build();
    },
    setMisses(n, { animate = true } = {}) {
      const next = clamp(Math.trunc(n) || 0, 0, 6);
      if (mode !== 'play') reset();
      if (next === misses) return;
      if (animate && next > misses) {
        for (const [name, part] of Object.entries(man.PARTS)) {
          if (part.step > misses && part.step <= next) popAt[name] = clock;
        }
        joltAt = clock;
        if (misses < 2 && next >= 2) restAt = clock;
      }
      misses = next;
      paint();
      render();
    },
    win() {
      if (mode === 'won') return;
      if (mode === 'lost') reset();
      winFrom = misses;
      mode = 'won';
      modeAt = clock;
      if (winFrom >= 3) {
        for (const [name, part] of Object.entries(man.PARTS)) if (part.step > misses) popAt[name] = clock;
      }
      paint();
      render();
    },
    lose() {
      if (mode === 'lost') return;
      if (mode === 'won') reset();
      mode = 'lost';
      if (misses < 6) joltAt = clock;
      misses = 6;
      paint();
      render();
    },
    reset,
    setSafeArea({ x, y, width, height }) {
      if (safe && safe.x === x && safe.y === y && safe.width === width && safe.height === height) return;
      const first = !safe;
      safe = { x, y, width, height };
      if (first) build();
      else buildSoon();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', run);
      reduced.removeEventListener('change', onMotion);
      root.remove();
      style.remove();
      view = null;
    },
  };
}
