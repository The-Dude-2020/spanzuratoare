import { randomUUID } from 'node:crypto';
import { baseLetter, isFixed, parseSecret } from './letters.js';
import { THEME_IDS, wordsFor, wordId } from './words/index.js';

export const MAX_MISSES = 6;
const LEVELS = ['usor', 'greu'];
const RECENT = 10;

export class GameError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const gameOver = () => new GameError(409, 'game-over', 'Jocul s-a terminat.');

export function createStore({ now = Date.now, random = Math.random, limits = {} } = {}) {
  const { maxGames = 5000, ttlMs = 24 * 3_600_000 } = limits;
  // Map keeps insertion order. Each use re-inserts the game, so the first entry is the oldest use.
  const games = new Map();

  const pick = (list) => list[Math.floor(random() * list.length)];

  function pickWord(theme, level, seen) {
    const pool = wordsFor(theme).filter((w) => w.level === level);
    const known = new Set(seen);
    const unseen = pool.filter((w) => !known.has(w.id));
    if (unseen.length) return pick(unseen);
    const recent = new Set(seen.slice(-RECENT));
    const older = pool.filter((w) => !recent.has(w.id));
    return pick(older.length ? older : pool);
  }

  const openCells = (game) =>
    [...game.word].map((char) => {
      if (isFixed(char)) return { char, fixed: true };
      return { char: game.used.some((u) => u.letter === baseLetter(char)) ? char : null };
    });

  const hiddenLetters = (game) => {
    const used = new Set(game.used.map((u) => u.letter));
    return [...new Set([...game.word].filter((c) => !isFixed(c)).map(baseLetter))].filter((c) => !used.has(c));
  };

  const status = (game) => {
    if (game.misses >= MAX_MISSES) return 'lost';
    return hiddenLetters(game).length ? 'playing' : 'won';
  };

  const canHint = (game) => status(game) === 'playing' && !game.hintUsed && MAX_MISSES - game.misses > 1;

  function view(game) {
    const state = status(game);
    return {
      id: game.id,
      theme: game.theme,
      category: game.category,
      level: game.level,
      twoPlayers: game.twoPlayers,
      cells: openCells(game),
      used: game.used.map((u) => ({ ...u })),
      misses: game.misses,
      maxMisses: MAX_MISSES,
      status: state,
      hintLeft: canHint(game),
      ...(state !== 'playing' && { word: game.word, wordId: wordId(game.theme, game.word) }),
    };
  }

  function find(id) {
    const game = games.get(id);
    if (!game || now() - game.lastUsed >= ttlMs) {
      games.delete(id);
      throw new GameError(404, 'no-game', 'Jocul nu mai există.');
    }
    games.delete(id);
    game.lastUsed = now();
    games.set(id, game);
    return game;
  }

  function add(fields) {
    for (const [id, game] of games) {
      if (games.size < maxGames && now() - game.lastUsed < ttlMs) break;
      games.delete(id);
    }
    const game = { id: randomUUID(), ...fields, used: [], misses: 0, hintUsed: false, lastUsed: now() };
    games.set(game.id, game);
    return view(game);
  }

  return {
    size: () => games.size,

    create(body) {
      const { theme, level, seen = [] } = body;
      if (!THEME_IDS.includes(theme)) throw new GameError(400, 'bad-theme', 'Tema nu există.');

      if ('secret' in body) {
        const word = parseSecret(body.secret);
        if (!word) {
          throw new GameError(400, 'bad-secret',
            'Scrie 2–24 de caractere: litere, spații sau cratime, cu cel puțin două litere diferite.');
        }
        return add({ theme, word, category: 'Cuvântul prietenului', level: null, twoPlayers: true });
      }

      if (!LEVELS.includes(level)) throw new GameError(400, 'bad-level', 'Nivelul nu există.');
      if (!Array.isArray(seen)) throw new GameError(400, 'bad-request', 'Cererea nu este corectă.');
      const { word, category } = pickWord(theme, level, seen.filter((id) => typeof id === 'string'));
      return add({ theme, word, category, level, twoPlayers: false });
    },

    get: (id) => view(find(id)),

    guess(id, letter) {
      const game = find(id);
      if (status(game) !== 'playing') throw gameOver();
      if (!game.used.some((u) => u.letter === letter)) {
        const hit = [...game.word].some((c) => baseLetter(c) === letter);
        game.used.push({ letter, hit, hint: false });
        if (!hit) game.misses += 1;
      }
      return view(game);
    },

    hint(id) {
      const game = find(id);
      if (status(game) !== 'playing') throw gameOver();
      if (!canHint(game)) throw new GameError(409, 'no-hint', 'Nu mai ai indiciu.');
      game.used.push({ letter: pick(hiddenLetters(game)), hit: true, hint: true });
      game.hintUsed = true;
      game.misses += 1;
      return view(game);
    },
  };
}
