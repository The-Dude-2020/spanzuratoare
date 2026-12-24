import { createApi } from './api.js';
import { createSound } from './sound.js';
import { createScene } from './scene/index.js';
import { THEMES } from './scene/themes/index.js';
import { createBoard } from './ui/board.js';
import { createController } from './ui/controller.js';
import { createDuo } from './ui/duo.js';
import { createKeyboard } from './ui/keyboard.js';
import { letterFromKey } from './ui/keymap.js';
import { watchLayout } from './ui/layout.js';
import { createMenu } from './ui/menu.js';
import { createNote } from './ui/note.js';
import { applyPalette } from './ui/palette.js';
import { grain, paperTitle, tornEdge } from './ui/paper.js';
import { createStore } from './ui/store.js';
import { themeForDate } from './ui/theme-date.js';

const $ = id => document.getElementById(id);

// Reading the property itself throws when the browser blocks storage.
let storage;
try {
  storage = window.localStorage;
} catch {
  storage = undefined;
}
const store = createStore(storage);
const currentTheme = () => (THEMES.some(t => t.id === store.theme()) ? store.theme() : themeForDate(new Date()));

const sound = createSound({ muted: store.muted() });
const scene = createScene($('scene'), { theme: currentTheme() });
const board = createBoard(document);
let shownMisses = 0;
let shownStatus = 'playing';

function drawScene({ game }, change) {
  if (change.type === 'loading') scene.reset();
  if (!game) return;
  const fresh = change.type === 'new';
  if (fresh) {
    scene.reset();
    shownMisses = 0;
    shownStatus = 'playing';
  }
  const worse = game.misses > shownMisses;
  if (fresh || worse) scene.setMisses(game.misses, { animate: !fresh });
  if (change.type === 'update') {
    if (worse) {
      sound.play(change.hint ? 'hit' : 'miss');
      sound.play('creak');
    } else if ((change.letter || change.hint) && game.status === 'playing') {
      sound.play('hit');
    }
  }
  if (game.status !== shownStatus) {
    if (game.status === 'won') scene.win();
    if (game.status === 'lost') scene.lose();
    if (!fresh) sound.play(game.status === 'won' ? 'win' : 'lose');
  }
  shownMisses = game.misses;
  shownStatus = game.status;
}

const controller = createController({
  api: createApi(),
  store,
  prefs: () => ({ theme: currentTheme(), level: store.level() }),
  onChange(state, change) {
    if (change.type === 'used') {
      keyboard.flash(change.letter);
      return;
    }
    board.render(state, change);
    keyboard.render(state, change);
    if (change.type !== 'idle') note.render(state);
    drawScene(state, change);
  },
});

function guess(letter) {
  sound.play('tap');
  controller.guess(letter);
}

const keyboard = createKeyboard($('keys'), guess);
const duo = createDuo(document, { create: controller.newDuo, onBack: controller.newGame });
const note = createNote(document, {
  onAgain: game => (game.twoPlayers ? duo.open({ ended: true }) : controller.newGame()),
  onRetry: controller.retry,
});

createMenu(document, {
  themes: THEMES,
  store,
  sound,
  current: currentTheme,
  game: () => controller.state.game,
  onTheme(id) {
    scene.setTheme(id);
    applyPalette(id);
  },
  onDuo: () => duo.open({ ended: controller.state.game?.status !== 'playing' }),
  onWords: controller.newGame,
});

$('new-game').addEventListener('click', controller.newGame);
$('hint').addEventListener('click', controller.hint);

document.addEventListener('keydown', event => {
  sound.unlock();
  // A held Enter must not press the next button that gets the focus.
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
  if (document.querySelector('dialog[open]')) return;
  const letter = letterFromKey(event);
  if (!letter) return;
  event.preventDefault();
  guess(letter);
});
// Safari on a phone accepts the click, not the pointerdown.
for (const type of ['pointerdown', 'click']) document.addEventListener(type, () => sound.unlock());
// A mouse or finger click must not leave the focus behind: a later Enter would press that button again.
document.addEventListener('click', event => {
  if (event.detail > 0) event.target.closest('button')?.blur();
}, true);

paperTitle($('title'));
grain();
applyPalette(currentTheme());
watchLayout({
  title: $('title'),
  panel: $('panel'),
  card: $('card'),
  onArea: area => scene.setSafeArea(area),
  onCard: tornEdge,
});
controller.start();
