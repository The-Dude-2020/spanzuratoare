import { columns, statusFor, wordGroups } from './text.js';

const HEART = 'M15 26L3 14Q-1 8 3 4Q9-1 15 7Q21-1 27 4Q31 9 27 14Z';
const heart = full => `<svg viewBox="0 0 30 28" aria-hidden="true"><path d="${HEART}" fill="${full ? '#e0454f' : '#cfc0a2'}"/>${full ? '<path d="M6 8q2-3 6-2" stroke="#ffb3b8" stroke-width="2.5" fill="none" stroke-linecap="round"/>' : ''}</svg>`;

const element = (tag, className, text) => {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
};

/* The part of the card that shows the game: category, word, message, lives and hint. */
export function createBoard(root) {
  const $ = id => root.getElementById(id);
  const [category, word, message, hearts, hint, hintCost, live] = ['category', 'word', 'message', 'hearts', 'hint', 'hint-cost', 'live'].map($);

  function renderWord(game) {
    const groups = game ? wordGroups(game) : [];
    const cols = groups.length ? columns(groups) : 1;
    const length = groups.reduce((n, g) => n + g.length + (g.space ? 1 : 0), 0);
    word.classList.toggle('one-line', length <= cols);
    word.style.setProperty('--cols', cols);
    word.replaceChildren(...groups.map(group => {
      const box = element('span', group.space ? 'group space' : 'group');
      box.append(...group.map(({ char, fixed, missed }) => {
        const kind = char === null ? ' empty' : fixed ? ' fixed' : missed ? ' missed' : '';
        return element('span', `tile${kind}`, char ?? '');
      }));
      return box;
    }));
    const spelled = groups.map(g => g.map(t => t.char ?? 'ascunsă').join(', ') + (g.space ? ', spațiu' : '')).join(', ');
    word.setAttribute('aria-label', spelled ? `Cuvântul: ${spelled}` : 'Cuvântul ascuns');
  }

  return {
    render({ game, busy, error, notice }, change) {
      renderWord(game);
      // A narrow phone hides the prefix, so that a long category stays on one line.
      category.replaceChildren(...(!game ? [] : game.twoPlayers ? [game.category] : [element('span', 'prefix', 'Categoria: '), game.category]));

      const lives = game ? game.maxMisses - game.misses : 0;
      const total = game?.maxMisses ?? 6;
      hearts.innerHTML = Array.from({ length: total }, (_, i) => heart(i < lives)).join('');
      hearts.setAttribute('aria-label', game ? `Vieți rămase: ${lives} din ${total}` : 'Vieți');

      const playing = game?.status === 'playing';
      hint.disabled = !playing || !game.hintLeft || lives <= 1;
      const spent = game?.used.some(u => u.hint);
      hintCost.textContent = spent ? 'folosit' : playing && lives <= 1 ? 'ai doar o viață' : 'costă o viață';

      if (change.type === 'pending' || change.type === 'idle') return;
      if (error) {
        message.textContent = '';
        live.textContent = error;
        return;
      }
      if (!game) {
        message.textContent = busy ? 'Se pregătește jocul…' : '';
        return;
      }
      const status = statusFor(game, change);
      message.textContent = notice || status.shown;
      live.textContent = notice || (change.type === 'new' && playing ? 'Joc nou. Alege o literă.' : status.spoken);
    },
  };
}
