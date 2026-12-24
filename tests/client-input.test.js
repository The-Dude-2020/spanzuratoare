import test from 'node:test';
import assert from 'node:assert/strict';
import { letterFromKey } from '../public/js/ui/keymap.js';
import { themeForDate } from '../public/js/ui/theme-date.js';

const key = (k, extra = {}) => ({ key: k, ...extra });

test('maps plain and Romanian letters to base letters', () => {
  assert.equal(letterFromKey(key('e')), 'E');
  for (const [typed, base] of [['ă', 'A'], ['Â', 'A'], ['î', 'I'], ['ș', 'S'], ['ț', 'T'], ['ş', 'S'], ['Ţ', 'T']]) {
    assert.equal(letterFromKey(key(typed)), base, typed);
  }
});

test('accepts decomposed diacritics', () => {
  assert.equal(letterFromKey(key('s\u0326')), 'S');
});

test('ignores shortcuts, repeats, composing and other keys', () => {
  for (const flag of ['ctrlKey', 'altKey', 'metaKey', 'repeat', 'isComposing']) {
    assert.equal(letterFromKey(key('f', { [flag]: true })), null, flag);
  }
  for (const other of ['Enter', ' ', '1', 'F5', 'Dead', 'é', 'ñ', '-']) {
    assert.equal(letterFromKey(key(other)), null, other);
  }
});

test('accepts a Romanian letter typed with AltGr', () => {
  const altGr = { ctrlKey: true, altKey: true, getModifierState: m => m === 'AltGraph' };
  assert.equal(letterFromKey(key('ș', altGr)), 'S');
  assert.equal(letterFromKey(key('f', altGr)), null);
});

test('ignores typing in fields', () => {
  for (const target of [{ tagName: 'INPUT' }, { tagName: 'TEXTAREA' }, { tagName: 'SELECT' }, { isContentEditable: true }]) {
    assert.equal(letterFromKey(key('a', { target })), null);
  }
  assert.equal(letterFromKey(key('a', { target: { tagName: 'BUTTON' } })), 'A');
});

test('selects the theme by date', () => {
  const at = (m, d) => themeForDate(new Date(2026, m - 1, d, 12));
  assert.equal(at(10, 1), 'halloween');
  assert.equal(at(10, 31), 'halloween');
  assert.equal(at(11, 1), 'munte');
  assert.equal(at(11, 30), 'munte');
  assert.equal(at(12, 1), 'craciun');
  assert.equal(at(1, 6), 'craciun');
  assert.equal(at(1, 7), 'munte');
  assert.equal(at(9, 30), 'munte');
});
