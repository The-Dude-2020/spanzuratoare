import express from 'express';
import { fileURLToPath } from 'node:url';
import { createStore, GameError } from './games.js';
import { parseGuess } from './letters.js';

const PUBLIC_DIR = fileURLToPath(new URL('../public', import.meta.url));
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
  "object-src 'none'; base-uri 'none'; frame-ancestors 'self'";
const MINUTE = 60_000;

const badRequest = () => new GameError(400, 'bad-request', 'Cererea nu este corectă.');
const notFound = () => new GameError(404, 'not-found', 'Nu am găsit ce cauți.');

function createRateLimit({ now, max }) {
  const hits = new Map();
  let nextSweep = 0;
  const recent = (address) => (hits.get(address) ?? []).filter((t) => now() - t < MINUTE);

  return {
    check(address) {
      if (now() >= nextSweep) {
        nextSweep = now() + MINUTE;
        for (const key of hits.keys()) if (!recent(key).length) hits.delete(key);
      }
      if (recent(address).length >= max) {
        throw new GameError(429, 'too-many', 'Prea multe jocuri noi. Așteaptă un minut.');
      }
    },
    add: (address) => hits.set(address, [...recent(address), now()]),
  };
}

function toGameError(err) {
  if (err instanceof GameError) return err;
  if (err.type === 'entity.parse.failed') return new GameError(400, 'bad-json', 'Cererea nu este un JSON corect.');
  if (err.status === 413) return new GameError(413, 'too-large', 'Cererea este prea mare.');
  if (err.status >= 400 && err.status < 500) return new GameError(err.status, 'bad-request', badRequest().message);
  console.error(err);
  return new GameError(500, 'server-error', 'Ceva nu a mers. Mai încearcă.');
}

export function createApp({ now = Date.now, random = Math.random, limits = {} } = {}) {
  const store = createStore({ now, random, limits });
  const rate = createRateLimit({ now, max: limits.newGamesPerMinute ?? 40 });

  const app = express();
  app.disable('x-powered-by');
  // Only a proxy on a private address can name the client in X-Forwarded-For.
  app.set('trust proxy', 'loopback, linklocal, uniquelocal');

  app.use((req, res, next) => {
    res.set({ 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' });
    next();
  });

  const api = express.Router();
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  api.use(express.json({ limit: '16kb' }));
  api.use((req, res, next) => {
    req.body ??= {};
    if (Array.isArray(req.body)) return next(badRequest());
    next();
  });

  api.get('/health', (req, res) => res.json({ ok: true }));
  api.post('/games', (req, res) => {
    rate.check(req.ip);
    const game = store.create(req.body);
    rate.add(req.ip);
    res.status(201).json(game);
  });
  api.get('/games/:id', (req, res) => res.json(store.get(req.params.id)));
  api.post('/games/:id/guesses', (req, res) => {
    store.get(req.params.id);
    const letter = parseGuess(req.body.letter);
    if (!letter) throw new GameError(400, 'bad-letter', 'Alege o literă de la A la Z.');
    res.json(store.guess(req.params.id, letter));
  });
  api.post('/games/:id/hint', (req, res) => res.json(store.hint(req.params.id)));

  app.use('/api', api);
  app.use(express.static(PUBLIC_DIR, {
    redirect: false,
    setHeaders: (res) => res.set('Cache-Control', 'no-cache'),
  }));
  app.use((req, res, next) => next(notFound()));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const { status, code, message } = toGameError(err);
    res.status(status).json({ error: message, code });
  });

  return app;
}
