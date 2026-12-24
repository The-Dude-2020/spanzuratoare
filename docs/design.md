# Spânzurătoarea: design

Date: 2026-12-24. The look: cut paper, a real background, a man in a chest harness who swings gently.

## Goals
- Fix the proven faults of the old game (list below).
- Add correct Romanian words, seven themes, two-player mode, a hint, sounds.
- Work for adults and for children from 9 years, on a laptop and on a phone.

## Not in scope
Accounts, leaderboards, online multiplayer, generated words, new npm packages.

## Rules for everybody
- Node 22, ES modules, Express 4 (only dependency). Browser: plain ES modules, no build step, no network requests to other hosts, no web fonts from the internet.
- All UI text is correct Romanian with comma-below ș ț. Tone: warm, short. No emoji in the UI.
- The rope never touches the neck. No blood, no death, no skull text such as „Ai murit”.
- Own characters only. No South Park character or outfit. No religious symbols near the gallows. No caricature of people: Chinese New Year shows lanterns, a dragon, a costume and animals, never changed facial features.
- The game must work under a path prefix (`/spanzuratoare/`, stripped by Caddy) and at the root: the client uses relative URLs such as `api/games`, never `/api`.
- Strict CSP: `default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'`. No inline scripts.
- Respect `prefers-reduced-motion`.
- Commit bodies in short, simple English. Subjects imperative, max 72 characters.

## Themes (id, name)
`munte` La munte, `halloween` Halloween, `craciun` Crăciun, `paste` Paște, `anul-chinezesc` Anul Nou Chinezesc, `basm` Basm, `furtuna` Ruperea de nori.
On first visit the client selects by date: 1–31 October halloween; 1 December–6 January craciun; otherwise munte. The player can change it at any time, and the choice is kept.

## Files
- `server.js` start only. `server/app.js` (`createApp(options)`), `server/games.js` (rules and store), `server/letters.js`, `server/words/<theme>.js` + `server/words/index.js`.
- `public/index.html`, `public/css/*.css`, `public/js/app.js` (start, state), `public/js/api.js`, `public/js/ui/*.js`, `public/js/sound.js`.
- `public/js/scene/index.js` (engine), `scene/paper.js` (drawing helpers), `scene/man.js`, `scene/gallows.js`, `scene/themes/<id>.js`, `scene/themes/index.js`.
- `tests/*.test.js`, run by `node --test`.

## Contract: HTTP
All answers are JSON. Errors: `{ "error": "<Romanian text>", "code": "<slug>" }`, never a stack trace.
- `POST api/games` body `{ theme, level: "usor"|"greu", seen: [wordId…] }` or `{ theme, secret: "<text>", }` for two players. 201 with a Game.
- `GET api/games/:id` → Game, or 404 `code: "no-game"`.
- `POST api/games/:id/guesses` body `{ letter: "A" }` → Game. A used letter returns the same Game without a new miss. 409 `game-over` when finished.
- `POST api/games/:id/hint` → Game. Opens one hidden base letter everywhere and costs one life. 409 `no-hint` with one life left, or already used in this game.
- `GET api/health` → `{ ok: true }`.

Game: `{ id, theme, category, level, twoPlayers, cells: [ {char:"Ă"} | {char:null} | {char:"-", fixed:true} | {char:" ", fixed:true} ], used: [ {letter:"A", hit:true, hint:false} ], misses, maxMisses: 6, status: "playing"|"won"|"lost", hintLeft: bool, word?, wordId? }`. For two players `level` is null and `category` is „Cuvântul prietenului”. `word` and `wordId` exist only when finished. When lost, `cells` stays as the player left it, and the client reveals the rest from `word`.
`wordId` is an opaque short hash. The client keeps seen ids per theme and sends the last 300. The server picks an unseen word; when all are seen it picks any word except the last 10 of `seen`.

Letters: a guess is A–Z. A opens A Ă Â, I opens I Î, S opens S Ș, T opens T Ț. The cell shows the true letter. Space and hyphen are open from the start. Cedilla ş ţ become ș ț.
Secret: 2–24 characters, Romanian letters, single spaces and hyphens, at least 2 different base letters. Otherwise 400 `bad-secret`.

Store: memory, id from `crypto.randomUUID`, 24 h after the last use, at most 5,000 games (oldest use goes first), new games limited to 40 a minute per client address (`X-Forwarded-For` trusted only from private addresses), JSON body at most 16 kB.

## Contract: scene
`import { createScene } from './scene/index.js'`
`const scene = createScene(element, { theme })` fills `element` with the background, gallows and man.
- `scene.setTheme(id)`; `scene.setMisses(n, { animate })` builds the man in steps 0–6 with a rope jolt; `scene.win()`: the man lands on the ground and does a happy dance; `scene.lose()`: dizzy face, bigger swing, tongue out; `scene.reset()`; `scene.destroy()`.
- `THEMES` from `scene/themes/index.js`: `[{ id, name }]`, in the order above. Each theme file exports `{ id, name, palette (CSS custom properties for the controls), gallows, man (costume parts), particles, scene(ctx) }`. Costume drawing lives in the theme file; the engine never tests a theme by name.
- The scene tells the page nothing about controls; the page passes the free area with `scene.setSafeArea({ x, y, width, height })` in CSS pixels, and the engine keeps man and gallows inside it.

## Controls
- Phone portrait: scene above, paper card below. Laptop and phone landscape: scene left, card right. No scrolling at 1366x768, 1366x650, 390x844, 360x640, 844x390. Longest word 13 letters on one line, or a break at space or hyphen.
- Keys at least 44 px high on phones where the height allows (36 px minimum in landscape), contrast at least 4.5:1 for text.
- Physical keyboard: letters, also ă â î ș ț mapped to the base letter; ignore Ctrl, Alt, Meta, repeats and typing in fields. A used letter flashes its key.
- One request at a time; an answer for an older game is thrown away. Reload restores the game (id in localStorage). A lost game on the server starts a new game with the text „Am pornit un joc nou.” Network errors show „Nu pot ajunge la joc. Mai încearcă.” with a button.
- End: all letters shown, the man visible for at least 1.5 s, then a small paper note that does not cover him, with the word and „Joacă din nou”, focused, Enter works.
- Screen reader: a status line with `aria-live`, for example „Litera E este în cuvânt. 3 vieți rămase.”
- Menu: theme, level, sound, „Doi jucători”. Two players: hidden input (with show button), then „Dă-i telefonul prietenului” screen, then the game. No repeated controls on the page.
- Sounds: made with Web Audio in code (paper tap, rope creak, hit, miss, win, lose), one mute button, kept. Start only after a gesture.
