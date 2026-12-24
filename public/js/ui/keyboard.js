export function createKeyboard(container, onLetter) {
  const keys = new Map([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(letter => {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'key';
    key.textContent = letter;
    key.addEventListener('click', () => onLetter(letter));
    return [letter, key];
  }));
  container.append(...keys.values());

  return {
    /* Used keys stay focusable (aria-disabled), so a second press can flash them. */
    render({ game }, change) {
      const used = new Map(game?.used.map(u => [u.letter, u]));
      for (const [letter, key] of keys) {
        const entry = used.get(letter);
        key.classList.toggle('good', Boolean(entry?.hit));
        key.classList.toggle('bad', entry?.hit === false);
        key.classList.toggle('waiting', change.type === 'pending' && change.letter === letter);
        key.setAttribute('aria-disabled', String(!game || game.status !== 'playing' || Boolean(entry)));
        key.setAttribute('aria-label', entry ? `${letter}, ${entry.hit ? 'în cuvânt' : 'nu este în cuvânt'}` : letter);
      }
    },
    flash(letter) {
      const key = keys.get(letter);
      key.classList.remove('flash');
      void key.offsetWidth;
      key.classList.add('flash');
    },
  };
}
