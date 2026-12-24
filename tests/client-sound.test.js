import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES, MASTER, createSound } from '../public/js/sound.js';

test('keeps any two overlapping sounds at or under a 0.5 peak', () => {
  const peaks = Object.values(RECIPES).map(voices => voices.reduce((sum, v) => sum + v.gain, 0) * MASTER);
  const [first, second] = peaks.sort((a, b) => b - a);
  assert.ok(first + second <= 0.5, `${first} + ${second}`);
  assert.deepEqual(Object.keys(RECIPES).sort(), ['creak', 'hit', 'lose', 'miss', 'tap', 'win']);
});

test('creates audio only after a gesture', () => {
  let made = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ connect: n => n, start() {}, stop() {}, gain: param(), frequency: param(), Q: param() });
  class Context {
    constructor() { made++; this.currentTime = 0; this.sampleRate = 100; this.state = 'running'; }
    createGain() { return node(); }
    createOscillator() { return node(); }
    createBiquadFilter() { return node(); }
    createBufferSource() { return node(); }
    createBuffer(channels, length) { return { getChannelData: () => new Float32Array(length) }; }
  }
  const sound = createSound({ Context });
  sound.play('hit');
  assert.equal(made, 0);
  sound.unlock();
  sound.play('hit');
  sound.play('creak');
  assert.equal(made, 1);
});
