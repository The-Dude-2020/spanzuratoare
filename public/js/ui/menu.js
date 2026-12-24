const SPEAKER = '<path d="M3 8h4l5-4v14l-5-4H3z" fill="currentColor"/>';

/* Theme, level, sound and the door to two players. A new choice of words applies when the menu closes. */
export function createMenu(root, { themes, store, sound, current, game, onTheme, onDuo, onWords }) {
  const $ = id => root.getElementById(id);
  const [menu, open, close, themeBox, levelBox, later, soundButton, duo] =
    ['menu', 'menu-open', 'menu-close', 'themes', 'levels', 'menu-later', 'sound', 'duo-open'].map($);
  let before = '';
  let toDuo = false;

  const choice = () => `${current()} ${store.level()}`;
  const untouched = () => {
    const g = game();
    return !g || (g.status === 'playing' && !g.used.length && !g.twoPlayers);
  };
  const showLater = () => { later.hidden = choice() === before || untouched(); };

  for (const { id, name } of themes) {
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'theme', value: id });
    const text = document.createElement('span');
    text.textContent = name;
    label.append(input, text);
    themeBox.append(label);
  }

  function renderSound() {
    const waves = sound.muted ? '<path d="M15 8l5 6M20 8l-5 6"/>' : '<path d="M15 8q3 3 0 6M18 5q6 6 0 12"/>';
    soundButton.innerHTML = `<svg viewBox="0 0 24 22" width="22" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">${SPEAKER}${waves}</svg>Sunet: ${sound.muted ? 'oprit' : 'pornit'}`;
  }

  themeBox.addEventListener('change', e => {
    store.setTheme(e.target.value);
    onTheme(e.target.value);
    showLater();
  });
  levelBox.addEventListener('change', e => {
    store.setLevel(e.target.value);
    showLater();
  });
  soundButton.addEventListener('click', () => {
    sound.setMuted(!sound.muted);
    store.setMuted(sound.muted);
    sound.unlock();
    sound.play('hit');
    renderSound();
  });
  open.addEventListener('click', () => {
    before = choice();
    toDuo = false;
    const theme = themeBox.querySelector(`[value="${current()}"]`);
    if (theme) theme.checked = true;
    levelBox.querySelector(`[value="${store.level()}"]`).checked = true;
    later.hidden = true;
    renderSound();
    menu.showModal();
  });
  close.addEventListener('click', () => menu.close());
  duo.addEventListener('click', () => {
    toDuo = true;
    menu.close();
    onDuo();
  });
  menu.addEventListener('close', () => {
    if (!toDuo && choice() !== before && untouched()) onWords();
  });
}
