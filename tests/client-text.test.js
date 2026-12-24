import test from 'node:test';
import assert from 'node:assert/strict';
import { wordGroups, columns, statusFor, checkSecret } from '../public/js/ui/text.js';
import { readableOn, contrast } from '../public/js/ui/color.js';

const open = c => ({ char: c });
const fixed = c => ({ char: c, fixed: true });
const cellsOf = (text, shown = '') => [...text].map(c => (c === '-' || c === ' ' ? fixed(c) : open(shown.includes(c) ? c : null)));
const game = over => ({ status: 'playing', misses: 0, maxMisses: 6, used: [], cells: [], ...over });

test('breaks only at a space or after a hyphen', () => {
  const groups = wordGroups({ cells: cellsOf('FĂT-FRUMOS'), status: 'playing' });
  assert.deepEqual(groups.map(g => g.length), [4, 6]);
  assert.deepEqual(wordGroups({ cells: cellsOf('ACADEA DE FAG'), status: 'playing' }).map(g => g.length), [6, 2, 3]);
});

test('completes the lost word and marks the missed letters', () => {
  const [group] = wordGroups({ cells: cellsOf('ȘOC', 'O'), status: 'lost', word: 'ȘOC' });
  assert.deepEqual(group.map(t => [t.char, t.missed]), [['Ș', true], ['O', false], ['C', true]]);
});

test('keeps words up to 13 letters on one line', () => {
  assert.equal(columns(wordGroups({ cells: cellsOf('CONSTANTINOPO'), status: 'playing' })), 13);
  assert.equal(columns(wordGroups({ cells: cellsOf('FĂT-FRUMOS'), status: 'playing' })), 10);
  assert.equal(columns(wordGroups({ cells: cellsOf('CASA CU NOUĂ FERESTRE'), status: 'playing' })), 13);
  assert.equal(columns(wordGroups({ cells: cellsOf('ABCDEFGHIJKLMNOPQRSTUVWX'), status: 'playing' })), 24);
  assert.equal(columns(wordGroups({ cells: cellsOf('SUPRAVEGHETOR NECUNOSCUT'), status: 'playing' })), 14);
});

test('describes the last guess for the eye and the ear', () => {
  const hit = statusFor(game({ misses: 3, used: [{ letter: 'E', hit: true }] }), { letter: 'E' });
  assert.equal(hit.spoken, 'Litera E este în cuvânt. 3 vieți rămase.');
  const miss = statusFor(game({ misses: 5, used: [{ letter: 'X', hit: false }] }), { letter: 'X' });
  assert.equal(miss.spoken, 'Litera X nu este în cuvânt. O viață rămasă.');
  assert.equal(miss.shown, 'Atenție, o singură viață!');
  assert.equal(statusFor(game()).shown, 'Alege o literă.');
  assert.match(statusFor(game({ status: 'won', word: 'MĂR' })).spoken, /Bravo.*MĂR/);
  assert.match(statusFor(game({ status: 'lost', word: 'MĂR', misses: 6 })).shown, /amețeală/);
});

test('checks a secret like the server does', () => {
  assert.equal(checkSecret('  făt-frumos '), null);
  assert.equal(checkSecret('Şoţ'), null);
  for (const bad of ['', 'a', 'aa', 'aăâ', 'abc1', 'a  b', 'a--b', '-ab', 'x'.repeat(23) + 'yz', 'été']) {
    assert.equal(typeof checkSecret(bad), 'string', bad);
  }
});

test('darkens a colour until white text is readable', () => {
  for (const accent of ['#e8701a', '#d8483f', '#f0b429', '#ffffff', '#123']) {
    assert.ok(contrast(readableOn(accent, '#ffffff'), '#ffffff') >= 4.5, accent);
  }
  assert.equal(readableOn('#123456', '#ffffff'), '#123456');
  assert.equal(readableOn('tomato', '#ffffff'), 'tomato');
});
