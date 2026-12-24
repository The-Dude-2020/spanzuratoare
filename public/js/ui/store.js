const SENT = 300;
const KEPT = 1000;
const GAME_ID = /^[\w-]{1,64}$/;

/* Choices survive a reload. Memory is the fallback when the browser blocks storage. */
export function createStore(storage) {
  const fallback = new Map();
  const read = key => {
    if (fallback.has(key)) return fallback.get(key);
    try { return storage.getItem(key); } catch { return null; }
  };
  const write = (key, value) => {
    try {
      storage.setItem(key, value);
      fallback.delete(key);
    } catch {
      fallback.set(key, value);
    }
  };
  const allSeen = theme => {
    try {
      const list = JSON.parse(read(`spz.seen.${theme}`) ?? '[]');
      return Array.isArray(list) ? list.filter(id => typeof id === 'string') : [];
    } catch {
      return [];
    }
  };
  return {
    gameId() {
      const id = read('spz.game');
      return GAME_ID.test(id) ? id : null;
    },
    setGameId: id => write('spz.game', id),
    theme: () => read('spz.theme'),
    setTheme: id => write('spz.theme', id),
    level: () => (read('spz.level') === 'greu' ? 'greu' : 'usor'),
    setLevel: level => write('spz.level', level),
    muted: () => read('spz.muted') === '1',
    setMuted: muted => write('spz.muted', muted ? '1' : '0'),
    seen: theme => allSeen(theme).slice(-SENT),
    addSeen(theme, id) {
      write(`spz.seen.${theme}`, JSON.stringify([...allSeen(theme).filter(x => x !== id), id].slice(-KEPT)));
    },
  };
}
