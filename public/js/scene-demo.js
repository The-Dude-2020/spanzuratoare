// Developer page. URL: ?theme=munte&misses=3&win=1&lose=1. Delete before release.
import { createScene } from './scene/index.js';
import { THEMES } from './scene/themes/index.js';

const params = new URLSearchParams(location.search);
const theme = THEMES.find((t) => t.id === params.get('theme')) ?? THEMES[0];
for (const [name, value] of Object.entries(theme.palette)) document.documentElement.style.setProperty(name, value);

const scene = createScene(document.getElementById('scene'), { theme: theme.id });
window.scene = scene;

function safeArea() {
  const card = document.getElementById('card').getBoundingClientRect();
  const title = document.querySelector('h1').getBoundingClientRect();
  const portrait = innerHeight > innerWidth;
  scene.setSafeArea(portrait
    ? { x: 0, y: title.bottom, width: innerWidth, height: card.top - title.bottom - 4 }
    : { x: 0, y: 8, width: card.left - 12, height: innerHeight - 16 });
}
safeArea();
addEventListener('resize', safeArea);

scene.setMisses(Number(params.get('misses') ?? 0), { animate: false });
if (params.has('win')) scene.win();
if (params.has('lose')) scene.lose();
