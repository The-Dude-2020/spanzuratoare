import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../server/games.js';
import { wordsFor } from '../server/words/index.js';

const HOUR = 3_600_000;
const secretGame = (store, secret) => store.create({ theme: 'munte', secret });
const clock = () => {
  const c = { time: 1_000_000 };
  c.now = () => c.time;
  return c;
};
const code = (expected) => (err) => err.code === expected;

test('a new game hides letters and shows spaces and hyphens', () => {
  const game = secretGame(createStore(), 'om de-fier');
  assert.deepEqual(game.cells, [
    { char: null }, { char: null }, { char: ' ', fixed: true }, { char: null }, { char: null },
    { char: '-', fixed: true }, { char: null }, { char: null }, { char: null }, { char: null },
  ]);
  assert.equal(game.status, 'playing');
  assert.equal(game.twoPlayers, true);
  assert.equal(game.level, null);
  assert.equal(game.category, 'Cuvântul prietenului');
  assert.equal(game.misses, 0);
  assert.equal(game.maxMisses, 6);
  assert.equal(game.hintLeft, true);
  assert.ok(!('word' in game) && !('wordId' in game));
});

test('one letter opens all its diacritic forms, repeated too', () => {
  const store = createStore();
  const { id } = secretGame(store, 'ăâaz');
  const game = store.guess(id, 'A');
  assert.deepEqual(game.cells.map((c) => c.char), ['Ă', 'Â', 'A', null]);
  assert.deepEqual(game.used, [{ letter: 'A', hit: true, hint: false }]);

  const other = secretGame(store, 'îișsțtz');
  store.guess(other.id, 'I');
  store.guess(other.id, 'S');
  assert.deepEqual(store.guess(other.id, 'T').cells.map((c) => c.char), ['Î', 'I', 'Ș', 'S', 'Ț', 'T', null]);
});

test('a used letter does not add a miss', () => {
  const store = createStore();
  const { id } = secretGame(store, 'mama');
  store.guess(id, 'Z');
  const game = store.guess(id, 'Z');
  assert.equal(game.misses, 1);
  assert.equal(game.used.length, 1);
});

test('win: the word and its id appear, then the game is closed', () => {
  const store = createStore();
  const { id } = secretGame(store, 'mama');
  store.guess(id, 'M');
  const game = store.guess(id, 'A');
  assert.equal(game.status, 'won');
  assert.equal(game.word, 'MAMA');
  assert.match(game.wordId, /^[0-9a-f]{10}$/);
  assert.equal(game.hintLeft, false);
  assert.throws(() => store.guess(id, 'Z'), code('game-over'));
  assert.throws(() => store.guess(id, 'A'), code('game-over'));
  assert.throws(() => store.hint(id), code('game-over'));
});

test('loss after six misses keeps the cells', () => {
  const store = createStore();
  const { id } = secretGame(store, 'mama');
  store.guess(id, 'M');
  let game;
  for (const letter of 'BCDEFG') game = store.guess(id, letter);
  assert.equal(game.status, 'lost');
  assert.equal(game.misses, 6);
  assert.deepEqual(game.cells.map((c) => c.char), ['M', null, 'M', null]);
  assert.equal(game.word, 'MAMA');
  assert.throws(() => store.guess(id, 'A'), code('game-over'));
});

test('a hint opens one hidden base letter everywhere and costs one life', () => {
  const store = createStore({ random: () => 0 });
  const { id } = secretGame(store, 'șasă');
  const game = store.hint(id);
  assert.deepEqual(game.cells.map((c) => c.char), ['Ș', null, 'S', null]);
  assert.deepEqual(game.used, [{ letter: 'S', hit: true, hint: true }]);
  assert.equal(game.misses, 1);
  assert.equal(game.hintLeft, false);
  assert.throws(() => store.hint(id), code('no-hint'));
});

test('a hint takes only hidden letters and can win', () => {
  const store = createStore({ random: () => 0.999 });
  const { id } = secretGame(store, 'mama');
  store.guess(id, 'A');
  const game = store.hint(id);
  assert.equal(game.status, 'won');
  assert.equal(game.used.at(-1).letter, 'M');
});

test('no hint with one life left', () => {
  const store = createStore();
  const { id } = secretGame(store, 'mama');
  for (const letter of 'BCDE') store.guess(id, letter);
  assert.equal(store.get(id).hintLeft, true);
  assert.equal(store.guess(id, 'F').hintLeft, false);
  assert.throws(() => store.hint(id), code('no-hint'));
});

test('a secret game still needs a known theme and a good secret', () => {
  const store = createStore();
  assert.throws(() => store.create({ theme: 'x', secret: 'mama' }), code('bad-theme'));
  for (const secret of ['a', null, ['mama'], { length: 4 }, 'straße']) {
    assert.throws(() => secretGame(store, secret), code('bad-secret'));
  }
});

test('theme and level are checked', () => {
  const store = createStore();
  for (const theme of [undefined, null, 'x', ['munte'], {}, '__proto__', 'constructor']) {
    assert.throws(() => store.create({ theme, level: 'usor' }), code('bad-theme'));
  }
  for (const level of [undefined, null, 'x', ['usor'], {}]) {
    assert.throws(() => store.create({ theme: 'munte', level }), code('bad-level'));
  }
  for (const seen of [null, 'abc', 7, {}]) {
    assert.throws(() => store.create({ theme: 'munte', level: 'usor', seen }), code('bad-request'));
  }
});

const pool = (theme, level) => wordsFor(theme).filter((w) => w.level === level);
const finish = (store, game) => {
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    if (store.get(game.id).status !== 'playing') break;
    store.guess(game.id, letter);
  }
  return store.get(game.id);
};

test('the server picks a word of the theme and level', () => {
  const store = createStore({ random: () => 0 });
  const game = finish(store, store.create({ theme: 'basm', level: 'greu' }));
  const [first] = pool('basm', 'greu');
  assert.equal(game.level, 'greu');
  assert.equal(game.twoPlayers, false);
  assert.equal(game.category, first.category);
  assert.equal(game.wordId, first.id);
});

test('the server picks an unseen word, rubbish in seen is ignored', () => {
  const store = createStore({ random: () => 0 });
  const words = pool('paste', 'usor');
  const last = words.at(-1);
  const seen = [null, 5, {}, ['x'], 'x'.repeat(1000), ...words.slice(0, -1).map((w) => w.id)];
  const game = finish(store, store.create({ theme: 'paste', level: 'usor', seen }));
  assert.equal(game.wordId, last.id);
});

test('with all words seen, the last 10 are not picked', () => {
  const store = createStore({ random: () => 0 });
  const words = pool('paste', 'usor');
  const ids = words.map((w) => w.id);
  const seen = [...ids.slice(10), ...ids.slice(0, 10)];
  const game = finish(store, store.create({ theme: 'paste', level: 'usor', seen }));
  assert.equal(game.wordId, ids[10]);
});

test('an unknown game is no-game', () => {
  const store = createStore();
  for (const id of ['x', '__proto__']) assert.throws(() => store.get(id), code('no-game'));
});

test('a game expires 24 hours after its last use', () => {
  const c = clock();
  const store = createStore({ now: c.now });
  const { id } = secretGame(store, 'mama');
  c.time += 23 * HOUR;
  store.guess(id, 'Z');
  c.time += 23 * HOUR;
  store.get(id);
  c.time += 24 * HOUR - 1;
  store.get(id);
  c.time += 24 * HOUR;
  assert.throws(() => store.get(id), code('no-game'));
});

test('at most 5,000 games, the oldest use goes first', () => {
  const store = createStore();
  const first = secretGame(store, 'mama').id;
  const second = secretGame(store, 'mama').id;
  for (let i = 2; i < 5000; i++) secretGame(store, 'mama');
  store.get(first);
  secretGame(store, 'mama');
  assert.equal(store.size(), 5000);
  store.get(first);
  assert.throws(() => store.get(second), code('no-game'));
});
