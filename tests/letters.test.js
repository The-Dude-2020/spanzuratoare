import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseLetter, parseGuess, parseSecret } from '../server/letters.js';

test('base letters group the diacritics', () => {
  assert.deepEqual([...'AĂÂ'].map(baseLetter), ['A', 'A', 'A']);
  assert.deepEqual([...'IÎ'].map(baseLetter), ['I', 'I']);
  assert.deepEqual([...'SȘ'].map(baseLetter), ['S', 'S']);
  assert.deepEqual([...'TȚ'].map(baseLetter), ['T', 'T']);
  assert.equal(baseLetter('B'), 'B');
});

test('a guess is one letter A-Z', () => {
  assert.equal(parseGuess('a'), 'A');
  assert.equal(parseGuess('Z'), 'Z');
  for (const bad of [undefined, null, 5, true, ['a'], { letter: 'a' }, '', 'ab', 'ă', 'Ș', 'ß', 'ﬁ', 'ſ', '\u212A', '1', ' ', 'a'.repeat(10000)]) {
    assert.equal(parseGuess(bad), null, JSON.stringify(bad)?.slice(0, 20));
  }
});

test('a secret is upper case with comma-below letters', () => {
  assert.equal(parseSecret('făt-frumos'), 'FĂT-FRUMOS');
  assert.equal(parseSecret('  om de zăpadă '), 'OM DE ZĂPADĂ');
  assert.equal(parseSecret('şoţ'), 'ȘOȚ');
  assert.equal(parseSecret('ŞOŢ'), 'ȘOȚ');
});

test('a secret with combining marks is composed (NFC)', () => {
  assert.equal(parseSecret('s\u0326arpe'), 'ȘARPE');
  assert.equal(parseSecret('s\u0327arpe'), 'ȘARPE');
  assert.equal(parseSecret('ma\u0306r'), 'MĂR');
});

test('a secret follows the length and character rules', () => {
  assert.equal(parseSecret('ab'), 'AB');
  assert.equal(parseSecret('a'.repeat(23) + 'b').length, 24);
  for (const bad of [undefined, null, 7, ['abc'], { a: 1 }, '', 'a', 'aa', 'aăâ', 'a'.repeat(24) + 'b',
    'a'.repeat(100000), 'ab1', 'a  b', 'a--b', 'a - b', '-ab', 'ab-', 'straße', 'ﬁne', 'ſat', 'café', 'ab!', 'a\tb', 'a\u00a0b', 'ab\u0301']) {
    assert.equal(parseSecret(bad), null, JSON.stringify(bad)?.slice(0, 30));
  }
});
