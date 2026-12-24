import test from 'node:test';
import assert from 'node:assert/strict';
import { createController } from '../public/js/ui/controller.js';
import { createStore } from '../public/js/ui/store.js';
import { ApiError, createApi } from '../public/js/api.js';

const tick = () => new Promise(r => setImmediate(r));
const game = (id, over) => ({ id, theme: 'munte', status: 'playing', misses: 0, maxMisses: 6, used: [], cells: [], hintLeft: true, twoPlayers: false, ...over });

function setup(saved) {
  const calls = [];
  const api = {};
  for (const name of ['create', 'get', 'guess', 'hint']) {
    api[name] = (...args) => new Promise((resolve, reject) => calls.push({ name, args, resolve, reject }));
  }
  const map = new Map(saved ? [['spz.game', saved]] : []);
  const store = createStore({ getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) });
  const changes = [];
  const controller = createController({ api, store, prefs: () => ({ theme: 'munte', level: 'usor' }), onChange: (s, c) => changes.push(c) });
  return { controller, calls, store, changes };
}

test('restores the saved game', async () => {
  const { controller, calls } = setup('old');
  controller.start();
  assert.deepEqual([calls[0].name, calls[0].args[0]], ['get', 'old']);
  calls[0].resolve(game('old'));
  await tick();
  assert.equal(controller.state.game.id, 'old');
});

test('starts a new game with a notice when the saved one is gone', async () => {
  const { controller, calls } = setup('old');
  controller.start();
  calls[0].reject(new ApiError({ status: 404, code: 'no-game' }));
  await tick();
  assert.equal(calls[1].name, 'create');
  calls[1].resolve(game('new'));
  await tick();
  assert.equal(controller.state.notice, 'Am pornit un joc nou.');
  assert.equal(controller.state.game.id, 'new');
});

test('throws away a late answer of an older game', async () => {
  const { controller, calls, store } = setup();
  controller.start();
  calls[0].resolve(game('one'));
  await tick();
  controller.guess('A');
  controller.newGame();
  assert.equal(controller.state.game, null);
  calls[2].resolve(game('two'));
  await tick();
  calls[1].resolve(game('one', { status: 'won', word: 'AA', wordId: 'w1' }));
  await tick();
  assert.equal(controller.state.game.id, 'two');
  assert.equal(store.gameId(), 'two');
});

test('throws away an old new-game answer that arrives last', async () => {
  const { controller, calls } = setup();
  controller.newGame();
  controller.newGame();
  calls[1].resolve(game('second'));
  await tick();
  calls[0].resolve(game('first'));
  await tick();
  assert.equal(controller.state.game.id, 'second');
});

test('sends one request at a time and queues typed letters', async () => {
  const { controller, calls } = setup();
  controller.newGame();
  calls[0].resolve(game('g'));
  await tick();
  controller.guess('A');
  controller.guess('B');
  controller.guess('B');
  assert.equal(calls.length, 2);
  calls[1].resolve(game('g', { used: [{ letter: 'A' }] }));
  await tick();
  assert.equal(calls.length, 3);
  assert.equal(calls[2].args[1], 'B');
});

test('drops queued letters when the game ends', async () => {
  const { controller, calls, store } = setup();
  controller.newGame();
  calls[0].resolve(game('g'));
  await tick();
  controller.guess('A');
  controller.guess('B');
  calls[1].resolve(game('g', { status: 'won', word: 'AA', wordId: 'w1' }));
  await tick();
  assert.equal(calls.length, 2);
  assert.deepEqual(store.seen('munte'), ['w1']);
});

test('flashes a used letter without a request', async () => {
  const { controller, calls, changes } = setup();
  controller.newGame();
  calls[0].resolve(game('g', { used: [{ letter: 'A' }] }));
  await tick();
  controller.guess('A');
  assert.equal(calls.length, 1);
  assert.deepEqual(changes.at(-1), { type: 'used', letter: 'A' });
});

test('offers a retry after a network error', async () => {
  const { controller, calls } = setup();
  controller.newGame();
  calls[0].resolve(game('g'));
  await tick();
  controller.guess('A');
  calls[1].reject(new ApiError({ network: true }));
  await tick();
  assert.equal(controller.state.error, 'Nu pot ajunge la joc. Mai încearcă.');
  controller.retry();
  assert.deepEqual([calls[2].name, calls[2].args[1]], ['guess', 'A']);
  assert.equal(controller.state.error, null);
});

test('reads the game again after a lost hint answer or a conflict', async () => {
  const { controller, calls } = setup();
  controller.newGame();
  calls[0].resolve(game('g'));
  await tick();
  controller.hint();
  calls[1].reject(new ApiError({ network: true }));
  await tick();
  controller.retry();
  assert.equal(calls[2].name, 'get');
  calls[2].resolve(game('g', { hintLeft: false }));
  await tick();
  controller.guess('A');
  calls[3].reject(new ApiError({ status: 409, code: 'game-over' }));
  await tick();
  assert.equal(calls[4].name, 'get');
});

test('keeps the current game when a secret is refused', async () => {
  const { controller, calls } = setup();
  controller.newGame();
  calls[0].resolve(game('g'));
  await tick();
  const answer = controller.newDuo('a');
  calls[1].reject(new ApiError({ status: 400, code: 'bad-secret', message: 'Cuvânt nepotrivit.' }));
  assert.deepEqual(await answer, { ok: false, message: 'Cuvânt nepotrivit.' });
  assert.equal(controller.state.game.id, 'g');
  assert.equal(controller.state.busy, false);
});

test('marks a secret answer as stale after another new game', async () => {
  const { controller, calls } = setup();
  const answer = controller.newDuo('casa');
  controller.newGame();
  calls[0].resolve(game('duo'));
  assert.deepEqual(await answer, { ok: false, stale: true });
});

test('uses relative URLs and turns failures into one error type', async () => {
  const seen = [];
  const reply = (status, body) => async url => { seen.push(url); return { ok: status < 300, status, json: async () => body }; };
  await createApi(reply(200, {})).get('a/b');
  assert.equal(seen[0], 'api/games/a%2Fb');
  await assert.rejects(createApi(reply(404, { error: 'x', code: 'no-game' })).get('1'), { code: 'no-game', network: false });
  await assert.rejects(createApi(reply(502, undefined)).get('1'), { network: true });
  await assert.rejects(createApi(async () => { throw new TypeError('down'); }).get('1'), { network: true });
});

test('keeps the retry button alive after a refused secret', async () => {
  const { controller, calls } = setup();
  controller.newGame();
  calls[0].reject(new ApiError({ network: true }));
  await tick();
  const answer = controller.newDuo('casa');
  calls[1].reject(new ApiError({ network: true }));
  await answer;
  assert.equal(controller.state.error, 'Nu pot ajunge la joc. Mai încearcă.');
  controller.retry();
  assert.equal(calls.length, 3);
});

test('loads a game when a refused secret interrupted the first one', async () => {
  const { controller, calls } = setup();
  controller.newGame();
  const answer = controller.newDuo('casa');
  calls[1].reject(new ApiError({ status: 400, code: 'bad-secret', message: 'Nu.' }));
  await answer;
  assert.equal(calls[2].name, 'create');
});
