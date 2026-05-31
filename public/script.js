// ── Session ─────────────────────────────────────────────
const sessionId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36);
const qs = () => `?session=${encodeURIComponent(sessionId)}`;

// ── State ───────────────────────────────────────────────
let state = {
  maskedWord: '',
  category: '',
  wordLength: 0,
  wrongGuesses: 0,
  maxLives: 6,
  guessed: [],
  gameOver: false,
  won: false,
  word: '',
};

// ── DOM refs ────────────────────────────────────────────
const wordLettersEl = document.getElementById('wordLetters');
const livesHeartsEl = document.getElementById('livesHearts');
const categoryEl = document.getElementById('category');
const overlayEl = document.getElementById('overlay');
const overlayEmoji = document.getElementById('overlayEmoji');
const overlayTitle = document.getElementById('overlayTitle');
const overlayWord = document.getElementById('overlayWord');
const overlayReset = document.getElementById('overlayReset');
const resetBtn = document.getElementById('resetBtn');
const keyboardBtns = document.querySelectorAll('.keyboard button');

// ── Part IDs for SVG (order matches wrong guesses) ─────
const partIds = ['part-head', 'part-body', 'part-larm', 'part-rarm', 'part-lleg', 'part-rleg'];

// ── API helpers ─────────────────────────────────────────
async function api(path, opts = {}) {
  const r = await fetch(`./${path}${qs()}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  return r.json();
}

// ── Render ──────────────────────────────────────────────

function renderWord() {
  wordLettersEl.innerHTML = '';
  const letters = state.maskedWord.split(' ');
  letters.forEach(ch => {
    const slot = document.createElement('div');
    slot.className = 'letter-slot';
    if (ch !== '_') {
      slot.textContent = ch;
      slot.classList.add('revealed');
    } else {
      slot.textContent = '';
    }
    wordLettersEl.appendChild(slot);
  });
}

function renderLives() {
  livesHeartsEl.innerHTML = '';
  for (let i = 0; i < state.maxLives; i++) {
    const heart = document.createElement('span');
    heart.className = 'heart';
    if (i < state.maxLives - state.wrongGuesses) {
      heart.textContent = '❤️';
    } else {
      heart.textContent = '❤️';
      heart.classList.add('lost');
    }
    livesHeartsEl.appendChild(heart);
  }
}

function renderCategory() {
  categoryEl.textContent = state.category;
}

function showBodyPart(index) {
  if (index < partIds.length) {
    const el = document.getElementById(partIds[index]);
    if (el) el.style.display = 'block';
  }
}

function renderKeyboard() {
  keyboardBtns.forEach(btn => {
    const key = btn.dataset.key;
    if (!state.guessed.includes(key)) return;

    btn.disabled = true;
    const isCorrect = state.maskedWord.includes(key);
    if (isCorrect) {
      btn.classList.add('correct');
    } else {
      btn.classList.add('wrong');
    }
  });
}

function render() {
  renderWord();
  renderLives();
  renderCategory();
  renderKeyboard();

  // Show body parts progressively
  for (let i = 0; i < state.wrongGuesses && i < partIds.length; i++) {
    showBodyPart(i);
  }
}

// ── Actions ─────────────────────────────────────────────

async function loadGame() {
  const data = await api('/api/word');
  state = { ...state, ...data };
  render();
}

async function guessLetter(letter) {
  if (state.gameOver) return;
  if (state.guessed.includes(letter.toUpperCase())) return;

  const data = await api('/api/guess', {
    method: 'POST',
    body: JSON.stringify({ letter }),
  });

  if (data.error) {
    // Already guessed or invalid — shake animation
    return;
  }

  state.maskedWord = data.maskedWord;
  state.wrongGuesses = data.wrongGuesses;
  state.guessed = data.guessed;
  state.gameOver = data.gameOver;
  state.won = data.won;
  if (data.word) state.word = data.word;

  // Show the body part for this wrong guess
  if (!data.isCorrect) {
    showBodyPart(state.wrongGuesses - 1);
  }

  render();

  if (state.gameOver) {
    setTimeout(showOverlay, 400);
  }
}

async function resetGame() {
  const data = await api('/api/reset', { method: 'POST' });
  state = { ...state, ...data };

  // Hide all body parts
  partIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  // Reset keyboard buttons
  keyboardBtns.forEach(btn => {
    btn.disabled = false;
    btn.classList.remove('correct', 'wrong', 'used');
  });

  overlayEl.style.display = 'none';
  render();
}

function showOverlay() {
  overlayEl.style.display = 'flex';
  if (state.won) {
    overlayEmoji.textContent = '🎉';
    overlayTitle.textContent = 'Felicitari! Ai castigat!';
    overlayTitle.style.color = 'var(--green)';
  } else {
    overlayEmoji.textContent = '💀';
    overlayTitle.textContent = 'Ai pierdut!';
    overlayTitle.style.color = 'var(--red)';
  }
  const displayWord = state.word || state.maskedWord.replace(/_/g, '?');
  overlayWord.textContent = `Cuvantul era: ${displayWord}`;
}

// ── Events ──────────────────────────────────────────────

keyboardBtns.forEach(btn => {
  btn.addEventListener('click', () => guessLetter(btn.dataset.key));
});

// Physical keyboard
document.addEventListener('keydown', (e) => {
  if (state.gameOver) return;
  const key = e.key.toUpperCase();
  if (/^[A-Z]$/.test(key)) {
    guessLetter(key);
  }
});

resetBtn.addEventListener('click', resetGame);
overlayReset.addEventListener('click', resetGame);

// ── Init ────────────────────────────────────────────────
loadGame();
