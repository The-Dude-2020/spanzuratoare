import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../public/js/ui/store.js';

const memory = () => {
  const map = new Map();
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
};

test('keeps seen ids per theme, newest last, without duplicates', () => {
  const store = createStore(memory());
  store.addSeen('munte', 'a');
  store.addSeen('munte', 'b');
  store.addSeen('munte', 'a');
  store.addSeen('basm', 'z');
  assert.deepEqual(store.seen('munte'), ['b', 'a']);
  assert.deepEqual(store.seen('basm'), ['z']);
});

test('sends at most the last 300 ids', () => {
  const store = createStore(memory());
  for (let i = 0; i < 350; i++) store.addSeen('munte', `w${i}`);
  const seen = store.seen('munte');
  assert.equal(seen.length, 300);
  assert.equal(seen.at(-1), 'w349');
  assert.equal(seen[0], 'w50');
});

test('keeps game id and choices', () => {
  const backing = memory();
  const store = createStore(backing);
  assert.equal(store.theme(), null);
  assert.equal(store.level(), 'usor');
  assert.equal(store.muted(), false);
  store.setTheme('basm');
  store.setLevel('greu');
  store.setMuted(true);
  store.setGameId('g1');
  const again = createStore(backing);
  assert.deepEqual([again.theme(), again.level(), again.muted(), again.gameId()], ['basm', 'greu', true, 'g1']);
});

test('survives broken or blocked storage', () => {
  const blocked = createStore({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } });
  blocked.setGameId('x');
  assert.equal(blocked.gameId(), 'x');
  const corrupt = memory();
  corrupt.setItem('spz.seen.munte', '{oops');
  assert.deepEqual(createStore(corrupt).seen('munte'), []);
});

test('a damaged game id counts as no game', () => {
  for (const [saved, expected] of [['..', null], ['x'.repeat(9000), null], [null, null], ['f2e774eb-5419-488c-a44a-c9d42688d664', 'f2e774eb-5419-488c-a44a-c9d42688d664']]) {
    assert.equal(createStore({ getItem: () => saved, setItem() {} }).gameId(), expected);
  }
});
