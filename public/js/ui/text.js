const LINE = 13;

/* Splits the cells into unbreakable groups: a line may end at a space or after a hyphen. */
export function wordGroups({ cells, status, word }) {
  const answer = status === 'lost' && word ? [...word] : null;
  const groups = [[]];
  cells.forEach((cell, i) => {
    if (cell.char === ' ') {
      groups.at(-1).space = true;
      groups.push([]);
      return;
    }
    const missed = cell.char === null && answer !== null;
    groups.at(-1).push({ char: missed ? answer[i] : cell.char, fixed: Boolean(cell.fixed), missed });
    if (cell.char === '-') groups.push([]);
  });
  return groups.filter(group => group.length);
}

/* The number of tiles that one line must hold. */
export function columns(groups) {
  const total = groups.reduce((sum, group) => sum + group.length + (group.space ? 1 : 0), 0);
  if (total <= LINE) return total;
  return Math.max(LINE, ...groups.map(group => group.length + (group.space ? 1 : 0)));
}

export const livesText = lives => (lives === 1 ? 'O viață rămasă.' : `${lives} vieți rămase.`);

export function statusFor(game, { letter, hint } = {}) {
  const lives = game.maxMisses - game.misses;
  if (game.status === 'won') {
    return { shown: 'Bravo, ai ghicit!', spoken: `Bravo, ai ghicit! Cuvântul este ${game.word}.` };
  }
  if (game.status === 'lost') {
    return { shown: 'Vai, ce amețeală! Mai încearcă.', spoken: `Nu mai sunt vieți. Cuvântul era ${game.word}.` };
  }
  let shown = 'Alege o literă.';
  let said = shown;
  const used = game.used.find(u => u.letter === letter);
  if (hint) {
    shown = 'O literă în plus, o viață în minus.';
    said = 'Indiciul a deschis o literă și a costat o viață.';
  } else if (used) {
    shown = used.hit ? `Da, ${letter} este în cuvânt!` : `${letter} nu este. Mai încearcă.`;
    said = `Litera ${letter} ${used.hit ? 'este' : 'nu este'} în cuvânt.`;
  }
  if (lives === 1) shown = 'Atenție, o singură viață!';
  return { shown, spoken: `${said} ${livesText(lives)}` };
}

const LETTERS = /^[A-ZĂÂÎȘȚ]+([ -][A-ZĂÂÎȘȚ]+)*$/;
const BASE = { Ă: 'A', Â: 'A', Î: 'I', Ș: 'S', Ț: 'T' };

export const cleanSecret = text => text.normalize('NFC').trim().toUpperCase().replaceAll('Ş', 'Ș').replaceAll('Ţ', 'Ț');

/* Returns a message for a secret that the server will refuse, or null. */
export function checkSecret(text) {
  const secret = cleanSecret(text);
  if (secret.length < 2) return 'Scrie cel puțin două litere.';
  if (secret.length > 24) return 'Cel mult 24 de semne.';
  if (!LETTERS.test(secret)) return 'Doar litere, cu un singur spațiu sau o cratimă între ele.';
  const distinct = new Set([...secret.replace(/[ -]/g, '')].map(c => BASE[c] ?? c));
  return distinct.size < 2 ? 'Pune măcar două litere diferite.' : null;
}
