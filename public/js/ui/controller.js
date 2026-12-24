const OFFLINE = 'Nu pot ajunge la joc. Mai încearcă.';
const RESTARTED = 'Am pornit un joc nou.';
const QUEUE = 6;

/*
 * Holds the game state. Each new game raises `epoch`, so a late answer of an older game is thrown away.
 * Only one request of the current game runs at a time.
 */
export function createController({ api, store, prefs, onChange }) {
  const state = { game: null, busy: false, error: null, notice: '' };
  let epoch = 0;
  let queue = [];
  let again = null;

  const emit = (type, extra) => onChange(state, { type, ...extra });
  const message = error => (error.network || !error.message ? OFFLINE : error.message);

  function begin() {
    epoch++;
    queue = [];
    again = null;
    Object.assign(state, { busy: true, error: null, notice: '' });
    return epoch;
  }

  function show(game, type, extra) {
    state.game = game;
    state.busy = false;
    store.setGameId(game.id);
    if (game.status !== 'playing') {
      queue = [];
      if (game.wordId && !game.twoPlayers) store.addSeen(game.theme, game.wordId);
    }
    emit(type, extra);
    if (queue.length) guess(queue.shift());
  }

  function fail(error, retry) {
    queue = [];
    again = retry;
    Object.assign(state, { busy: false, error: message(error) });
    emit('error');
  }

  async function run(request, onSuccess, onError) {
    const mine = epoch;
    let game;
    try {
      game = await request();
    } catch (error) {
      if (mine === epoch) onError(error);
      return;
    }
    if (mine === epoch) onSuccess(game);
  }

  async function newGame(notice = '') {
    begin();
    state.game = null;
    emit('loading');
    const { theme, level } = prefs();
    await run(
      () => api.create({ theme, level, seen: store.seen(theme) }),
      game => {
        state.notice = notice;
        show(game, 'new');
      },
      error => fail(error, () => newGame(notice)),
    );
  }

  function restore() {
    const id = store.gameId();
    if (!id) return newGame();
    begin();
    emit('loading');
    return run(
      () => api.get(id),
      game => show(game, 'new'),
      error => (error.code === 'no-game' ? newGame(RESTARTED) : fail(error, restore)),
    );
  }

  /* Reads the current game again when the client cannot know what the server did. */
  function resync() {
    const { id } = state.game;
    Object.assign(state, { busy: true, error: null });
    return run(
      () => api.get(id),
      game => show(game, 'update', {}),
      error => (error.code === 'no-game' ? newGame(RESTARTED) : fail(error, resync)),
    );
  }

  function act(request, extra, retry) {
    Object.assign(state, { busy: true, error: null, notice: '' });
    emit('pending', extra);
    return run(
      request,
      game => show(game, 'update', extra),
      error => {
        if (error.code === 'no-game') newGame(RESTARTED);
        else if (error.status === 409) resync();
        else fail(error, retry);
      },
    );
  }

  function guess(letter) {
    const { game } = state;
    if (!game || game.status !== 'playing') return undefined;
    if (game.used.some(u => u.letter === letter)) {
      emit('used', { letter });
      if (queue.length && !state.busy) return guess(queue.shift());
      return undefined;
    }
    if (state.busy) {
      if (!queue.includes(letter) && queue.length < QUEUE) queue.push(letter);
      return undefined;
    }
    return act(() => api.guess(game.id, letter), { letter }, () => guess(letter));
  }

  function hint() {
    const { game, busy } = state;
    if (busy || !game || game.status !== 'playing' || !game.hintLeft) return undefined;
    return act(() => api.hint(game.id), { hint: true }, resync);
  }

  async function newDuo(secret) {
    // A refused secret leaves the screen as it was, so a shown retry must keep working.
    const shown = { error: state.error, again };
    begin();
    const mine = epoch;
    try {
      const game = await api.create({ theme: prefs().theme, secret });
      if (mine !== epoch) return { ok: false, stale: true };
      show(game, 'new');
      return { ok: true };
    } catch (error) {
      if (mine !== epoch) return { ok: false, stale: true };
      Object.assign(state, { busy: false, error: shown.error });
      again = shown.again;
      emit('idle');
      if (!state.game && !state.error) newGame();
      return { ok: false, message: message(error) };
    }
  }

  return {
    state,
    start: restore,
    newGame: () => newGame(),
    newDuo,
    guess,
    hint,
    retry() {
      const retry = again;
      if (!retry) return;
      again = null;
      state.error = null;
      emit('pending', {});
      retry();
    },
  };
}
