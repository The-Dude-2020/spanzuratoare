import { checkSecret, cleanSecret } from './text.js';

/* Two players: write the word in secret, pass the phone, guess. */
export function createDuo(root, { create, onBack }) {
  const $ = id => root.getElementById(id);
  const [dialog, form, input, show, error, ok, back, handoff, ready] =
    ['duo', 'duo-form', 'secret', 'secret-show', 'duo-error', 'duo-ok', 'duo-back', 'handoff', 'handoff-ok'].map($);
  let sending = false;
  let done = false;
  let afterEnd = false;

  function reveal(visible) {
    // A password field makes the browser offer to save the word.
    input.classList.toggle('masked', !visible);
    show.textContent = visible ? 'Ascunde' : 'Arată';
    show.setAttribute('aria-pressed', String(visible));
  }

  show.addEventListener('click', () => reveal(input.classList.contains('masked')));
  input.addEventListener('input', () => { error.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sending) return;
    const problem = checkSecret(input.value);
    if (problem) {
      error.textContent = problem;
      input.focus();
      return;
    }
    sending = true;
    ok.disabled = true;
    const answer = await create(cleanSecret(input.value));
    sending = false;
    ok.disabled = false;
    if (answer.stale || !dialog.open) return;
    if (!answer.ok) {
      error.textContent = answer.message;
      return;
    }
    done = true;
    input.value = '';
    reveal(false);
    form.hidden = true;
    handoff.hidden = false;
    dialog.setAttribute('aria-labelledby', 'handoff-title');
    ready.focus();
  });
  back.addEventListener('click', () => dialog.close());
  ready.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    input.value = '';
    // Leaving without a word drops a pending answer, and never leaves the player on a finished game.
    if (!done && (sending || afterEnd)) onBack();
  });

  return {
    open({ ended = false } = {}) {
      afterEnd = ended;
      done = false;
      input.value = '';
      error.textContent = '';
      reveal(false);
      form.hidden = false;
      handoff.hidden = true;
      dialog.setAttribute('aria-labelledby', 'duo-title');
      dialog.showModal();
      input.focus();
    },
  };
}
