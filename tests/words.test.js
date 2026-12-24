import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEME_IDS, wordsFor } from '../server/words/index.js';
import { parseSecret, baseLetter, isFixed } from '../server/letters.js';

const EXPECTED = ['munte', 'halloween', 'craciun', 'paste', 'anul-chinezesc', 'basm', 'furtuna'];

test('the seven themes exist', () => {
  assert.deepEqual(THEME_IDS, EXPECTED);
});

for (const theme of EXPECTED) {
  test(`words of ${theme} follow the mechanical rules`, () => {
    const list = wordsFor(theme);
    const words = list.map((w) => w.word);
    const ids = list.map((w) => w.id);
    assert.deepEqual(words.filter((w, i) => words.indexOf(w) !== i), [], 'duplicates');
    assert.equal(new Set(ids).size, ids.length, 'duplicate ids');

    for (const { word, category, level } of list) {
      assert.match(word, /^[A-ZĂÂÎȘȚ]+(?:[ -][A-ZĂÂÎȘȚ]+)*$/, word);
      assert.equal(word, word.normalize('NFC'), word);
      const parts = word.split(/[ -]/);
      const letters = parts.join('').length;
      assert.ok(letters >= 3, `${word}: too short`);
      assert.ok(parts.every((p) => p.length <= 13), `${word}: part too long`);
      assert.ok(new Set([...word].filter((c) => !isFixed(c)).map(baseLetter)).size >= 2, word);
      assert.ok(category.length > 0 && !/[şţŞŢ]/.test(category), category);
      assert.ok(level === 'usor' || level === 'greu', level);
      if (word.length <= 24) assert.equal(parseSecret(word), word);
    }

    const categories = new Set(list.map((w) => w.category)).size;
    const easy = list.filter((w) => w.level === 'usor').length;
    const hard = list.length - easy;
    assert.ok(hard >= 15, `hard: ${hard}`);
    if (theme === 'munte') {
      assert.ok(list.length >= 320, `total: ${list.length}`);
      assert.ok(categories >= 10, `categories: ${categories}`);
    } else {
      assert.ok(list.length >= 60, `total: ${list.length}`);
      assert.ok(easy >= 35, `easy: ${easy}`);
      assert.ok(categories >= 2 && categories <= 4, `categories: ${categories}`);
    }
  });
}
