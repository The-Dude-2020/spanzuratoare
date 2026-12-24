import { createHash } from 'node:crypto';
import munte from './munte.js';
import halloween from './halloween.js';
import craciun from './craciun.js';
import paste from './paste.js';
import anulChinezesc from './anul-chinezesc.js';
import basm from './basm.js';
import furtuna from './furtuna.js';

const PACKS = { munte, halloween, craciun, paste, 'anul-chinezesc': anulChinezesc, basm, furtuna };

export const THEME_IDS = Object.keys(PACKS);

export const wordId = (theme, word) =>
  createHash('sha256').update(`${theme}\n${word}`).digest('hex').slice(0, 10);

const expand = (theme, pack) =>
  Object.entries(pack).flatMap(([category, levels]) =>
    Object.entries(levels).flatMap(([level, text]) =>
      text.split(',').map((entry) => {
        const word = entry.trim().toLocaleUpperCase('ro');
        return { word, category, level, id: wordId(theme, word) };
      })));

const WORDS = new Map(Object.entries(PACKS).map(([theme, pack]) => [theme, expand(theme, pack)]));

export const wordsFor = (theme) => WORDS.get(theme);
