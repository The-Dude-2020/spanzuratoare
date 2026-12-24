const DELAY = 1500;

/* The paper slip over the keys: the end of a game, or a lost connection. */
export function createNote(root, { onAgain, onRetry }) {
  const $ = id => root.getElementById(id);
  const [card, note, text, button] = ['card', 'note', 'note-text', 'note-button'].map($);
  let timer = 0;
  let ending = null;
  let action = null;

  button.addEventListener('click', () => action?.());

  function open(label, onClick, ...content) {
    text.replaceChildren(...content);
    button.textContent = label;
    action = onClick;
    note.hidden = false;
    if (!root.querySelector('dialog[open]')) button.focus({ preventScroll: true });
  }

  function reset() {
    clearTimeout(timer);
    ending = null;
    note.hidden = true;
    card.classList.remove('ended', 'covered');
  }

  return {
    render({ game, error }) {
      if (error) {
        reset();
        card.classList.add('covered');
        open('Reîncearcă', onRetry, error);
        return;
      }
      if (!game || game.status === 'playing') {
        reset();
        return;
      }
      if (ending === game.id) return;
      reset();
      ending = game.id;
      // The player sees the man and the full word before the slip appears.
      timer = setTimeout(() => {
        card.classList.add('ended');
        const word = document.createElement('strong');
        word.textContent = game.word;
        open('Joacă din nou', () => onAgain(game), 'Cuvântul:', word);
      }, DELAY);
    },
  };
}
