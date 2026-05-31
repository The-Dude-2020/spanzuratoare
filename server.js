import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static('public'));

// ── Word Database ─────────────────────────────────────────
const WORDS = {
  "Animale": ["cal", "pisica", "caine", "elefant", "leopard", "girafa", "pinguin", "delfin", "vultur", "bufnita", "iepure", "rechin", "crocodil", "hiena", "urs"],
  "Fructe": ["mere", "banana", "caise", "pere", "portocale", "struguri", "capsuni", "kiwi", "ananas", "mango", "papaia", "guava", "avocado", "cirese", "zmeura"],
  "Legume": ["rosii", "castraveti", "morcov", "varza", "ardei", "ceapa", "usturoi", "fasole", "cartofi", "dovleac", "spanac", "ridichi", "salata", "conopida", "telina"],
  "Tari": ["franta", "spania", "italia", "germania", "japonia", "india", "brazilia", "egipt", "canada", "norvegia", "portugalia", "suedia", "polonia", "argentina", "australia"],
  "Orase": ["bucuresti", "cluj", "brasov", "timisoara", "iasi", "sibiu", "constanta", "paris", "roma", "lisabona", "tokyo", "berlin", "londra", "madrid", "viena"],
  "Sporturi": ["fotbal", "tenis", "handbal", "baschet", "box", "atletism", "inot", "curling", "gimnastica", "ciclism", "karate", "rugby", "hochei", "volei", "golf"],
  "Muzica": ["pian", "chitara", "vioara", "tobe", "flaut", "saxofon", "trompeta", "harpa", "orga", "clarinet", "violoncel", "mandolina", "banjo", "acordeon", "timbal"],
  "Mese": ["cina", "pranz", "aperitiv", "gustare", "festin", "banchet", "ospat", "supeu", "bufet", "prajitura"],
  "Profesiuni": ["doctor", "profesor", "avocat", "pilot", "artist", "inginer", "jurnalist", "arhitect", "fotograf", "programator", "bucatar", "farmacist", "pompier", "politist", "mecanic"],
  "Haine": ["ciorapi", "bluza", "fusta", "cizme", "esarfa", "fular", "palton", "costum", "pantaloni", "geaca", "bereta", "pulover", "tricou", "cravata", "papuci"],
};

const MAX_LIVES = 6;

// ── Session State ─────────────────────────────────────────
const sessions = new Map();

function createSession() {
  const categories = Object.keys(WORDS);
  const category = categories[Math.floor(Math.random() * categories.length)];
  const words = WORDS[category];
  const word = words[Math.floor(Math.random() * words.length)].toUpperCase();

  return {
    word,
    category,
    guessed: new Set(),
    wrongGuesses: 0,
    gameOver: false,
    won: false,
  };
}

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, createSession());
  }
  return sessions.get(sessionId);
}

function maskWord(word, guessed) {
  return word.split('').map(l => guessed.has(l) ? l : '_').join(' ');
}

function checkWin(word, guessed) {
  return [...word].every(l => guessed.has(l));
}

// ── Routes ────────────────────────────────────────────────

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/word', (req, res) => {
  const session = getSession(req.query.session || 'default');
  res.json({
    maskedWord: maskWord(session.word, session.guessed),
    category: session.category,
    wordLength: session.word.length,
    wrongGuesses: session.wrongGuesses,
    maxLives: MAX_LIVES,
    guessed: [...session.guessed],
    gameOver: session.gameOver,
    won: session.won,
  });
});

app.post('/api/guess', (req, res) => {
  const session = getSession(req.query.session || 'default');
  if (session.gameOver) {
    return res.status(400).json({ error: 'Jocul s-a terminat' });
  }

  const { letter } = req.body;
  if (!letter || letter.length !== 1 || !/[A-Z]/.test(letter.toUpperCase())) {
    return res.status(400).json({ error: 'Introdu o litera valida' });
  }

  const upperLetter = letter.toUpperCase();

  if (session.guessed.has(upperLetter)) {
    return res.status(400).json({ error: `Ai deja ghicit '${upperLetter}'` });
  }

  session.guessed.add(upperLetter);

  if (!session.word.includes(upperLetter)) {
    session.wrongGuesses++;
  }

  // Check win/lose
  if (checkWin(session.word, session.guessed)) {
    session.gameOver = true;
    session.won = true;
  } else if (session.wrongGuesses >= MAX_LIVES) {
    session.gameOver = true;
    session.won = false;
  }

  res.json({
    maskedWord: maskWord(session.word, session.guessed),
    wrongGuesses: session.wrongGuesses,
    guessed: [...session.guessed],
    gameOver: session.gameOver,
    won: session.won,
    isCorrect: session.word.includes(upperLetter),
    letter: upperLetter,
    word: session.gameOver ? session.word : undefined,
  });
});

app.post('/api/reset', (req, res) => {
  const sessionId = req.query.session || 'default';
  sessions.set(sessionId, createSession());
  const session = sessions.get(sessionId);

  res.json({
    maskedWord: maskWord(session.word, session.guessed),
    category: session.category,
    wordLength: session.word.length,
    wrongGuesses: 0,
    maxLives: MAX_LIVES,
    guessed: [],
    gameOver: false,
    won: false,
  });
});

const PORT = 3030;
app.listen(PORT, () => console.log(`HangMan running on :${PORT}`));
