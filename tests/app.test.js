import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { clientKey, createApp } from '../server/app.js';

async function start(t, options, { remoteAddress } = {}) {
  const app = createApp(options);
  const server = createServer((req, res) => {
    // A test cannot connect from a public address, so fake the socket address.
    if (remoteAddress) Object.defineProperty(req.socket, 'remoteAddress', { value: remoteAddress, configurable: true });
    app(req, res);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, { body, raw, headers = {}, method } = {}) => {
    const sends = body !== undefined || raw !== undefined;
    const res = await fetch(base + path, {
      method: method ?? (sends ? 'POST' : 'GET'),
      headers: { ...(sends && { 'Content-Type': 'application/json' }), ...headers },
      body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
    const text = await res.text();
    const json = res.headers.get('content-type')?.includes('json') ? JSON.parse(text) : null;
    return { status: res.status, headers: res.headers, text, json };
  };
  return call;
}

const newGame = { theme: 'munte', level: 'usor', seen: [] };

test('health and the security headers', async (t) => {
  const call = await start(t);
  const res = await call('/api/health');
  assert.deepEqual(res.json, { ok: true });
  assert.equal(res.headers.get('content-security-policy'),
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'");
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('static files use no-cache and an ETag', async (t) => {
  const call = await start(t);
  const res = await call('/');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-cache');
  assert.ok(res.headers.get('etag'));
  assert.ok(res.headers.get('content-security-policy'));
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('a full game over HTTP', async (t) => {
  const call = await start(t);
  const made = await call('/api/games', { body: { theme: 'basm', secret: 'zmeu' } });
  assert.equal(made.status, 201);
  const path = `/api/games/${made.json.id}`;
  assert.equal((await call(`${path}/guesses`, { body: { letter: 'z' } })).json.used[0].letter, 'Z');
  assert.equal((await call(`${path}/hint`, { method: 'POST' })).json.misses, 1);
  assert.equal((await call(`${path}/hint`, { method: 'POST' })).json.code, 'no-hint');
  assert.equal((await call(path)).status, 200);
  const made2 = await call('/api/games', { body: newGame });
  assert.equal(made2.status, 201);
  assert.equal(made2.json.level, 'usor');
});

test('bad input gives a JSON error without a stack trace', async (t) => {
  const call = await start(t);
  const { id } = (await call('/api/games', { body: newGame })).json;
  const guesses = `/api/games/${id}/guesses`;
  const cases = [
    [guesses, { body: { letter: ['a'] } }, 400, 'bad-letter'],
    [guesses, { body: { letter: 'ß' } }, 400, 'bad-letter'],
    [guesses, { body: { letter: 'ﬁ' } }, 400, 'bad-letter'],
    [guesses, { body: { letter: null } }, 400, 'bad-letter'],
    [guesses, { body: {} }, 400, 'bad-letter'],
    [guesses, { body: ['a'] }, 400, 'bad-request'],
    [guesses, { raw: 'null' }, 400, 'bad-json'],
    [guesses, { raw: '{"letter":' }, 400, 'bad-json'],
    [guesses, { raw: 'a', headers: { 'Content-Type': 'text/plain' } }, 400, 'bad-letter'],
    [guesses, { method: 'POST' }, 400, 'bad-letter'],
    [guesses, { body: { letter: 'a'.repeat(20000) } }, 413, 'too-large'],
    [guesses, { raw: '{}', headers: { 'Content-Type': 'application/json; charset=latin9' } }, 415, 'bad-request'],
    ['/api/games', { body: { theme: 'munte', secret: 'a'.repeat(10000) } }, 400, 'bad-secret'],
    ['/api/games', { body: { theme: ['munte'], level: 'usor' } }, 400, 'bad-theme'],
    ['/api/games/nope', {}, 404, 'no-game'],
    ['/api/games/nope/guesses', { body: { letter: 'a' } }, 404, 'no-game'],
    ['/api/games/nope/hint', { method: 'POST' }, 404, 'no-game'],
    ['/api/games/%E0%A4%A', {}, 400, 'bad-request'],
    ['/api/word', {}, 404, 'not-found'],
    ['/api/reset', { method: 'POST' }, 404, 'not-found'],
    ['/nothing.js', {}, 404, 'not-found'],
  ];
  for (const [path, options, status, code] of cases) {
    const res = await call(path, options);
    assert.equal(res.status, status, `${path} ${code}: ${res.text}`);
    assert.equal(res.json?.code, code, `${path}: ${res.text}`);
    assert.deepEqual(Object.keys(res.json), ['error', 'code']);
    assert.doesNotMatch(res.text, /node_modules|\bat \//);
  }
});

const flood = async (call, count, headers) => {
  const statuses = [];
  for (let i = 0; i < count; i++) statuses.push((await call('/api/games', { body: newGame, headers: headers?.(i) })).status);
  return statuses;
};

test('40 new games a minute for each address', async (t) => {
  let time = 0;
  const call = await start(t, { now: () => time });
  assert.deepEqual(new Set(await flood(call, 40)), new Set([201]));
  const limited = await call('/api/games', { body: newGame });
  assert.equal(limited.status, 429);
  assert.equal(limited.json.code, 'too-many');
  time += 59_999;
  assert.equal((await call('/api/games', { body: newGame })).status, 429);
  time += 1;
  assert.equal((await call('/api/games', { body: newGame })).status, 201);
});

test('rejected requests do not use the limit', async (t) => {
  const call = await start(t, { limits: { newGamesPerMinute: 1 } });
  await call('/api/games', { body: {} });
  assert.equal((await call('/api/games', { body: newGame })).status, 201);
});

test('a private proxy can name the client address', async (t) => {
  const call = await start(t, { limits: { newGamesPerMinute: 1 } });
  const statuses = await flood(call, 2, (i) => ({ 'X-Forwarded-For': `203.0.113.${i}` }));
  assert.deepEqual(statuses, [201, 201]);
});

test('a public address cannot forge X-Forwarded-For', async (t) => {
  const call = await start(t, { limits: { newGamesPerMinute: 1 } }, { remoteAddress: '198.51.100.7' });
  const statuses = await flood(call, 2, (i) => ({ 'X-Forwarded-For': `203.0.113.${i}` }));
  assert.deepEqual(statuses, [201, 429]);
});

test('the limit counts one IPv6 /64 as one client', () => {
  assert.equal(clientKey('2001:db8:1:2:aaaa::1'), clientKey('2001:0db8:1:2:bbbb:1:2:3'));
  assert.notEqual(clientKey('2001:db8:1:2::1'), clientKey('2001:db8:1:3::1'));
  assert.equal(clientKey('::1'), '0:0:0:0');
  assert.equal(clientKey('::ffff:203.0.113.7'), '::ffff:203.0.113.7');
  assert.equal(clientKey('203.0.113.7'), '203.0.113.7');
});
