const TEXTS = [
  'The quick brown fox jumps over the lazy dog while the morning sun rises slowly over the quiet valley.',
  'Success is the sum of small efforts repeated day in and day out until it becomes second nature.',
  'A journey of a thousand miles begins with a single step, so take it now and keep moving forward.',
  'Technology moves quickly, but the ideas that shape great products are built on simple, human needs.',
  'The ocean stretched endlessly before them, glittering under a sky that promised a day of adventure.',
  'Small habits compound over time, turning ordinary routines into remarkable long term results.',
  'She opened the old book and found a pressed flower between the pages, a memory from another summer.',
  'Good code is like a good joke: it needs no explanation, only a clear structure that reads naturally.',
];

const BEST_KEY = 'typedash.best';

const textDisplay = document.getElementById('textDisplay');
const typeInput = document.getElementById('typeInput');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const timerEl = document.getElementById('timer');
const errorsEl = document.getElementById('errors');
const progressBar = document.getElementById('progressBar');
const restartBtn = document.getElementById('restartBtn');
const nextBtn = document.getElementById('nextBtn');
const durationSelect = document.getElementById('durationSelect');
const results = document.getElementById('results');
const resultsEmoji = document.getElementById('resultsEmoji');
const resultsTitle = document.getElementById('resultsTitle');
const finalWpm = document.getElementById('finalWpm');
const finalAccuracy = document.getElementById('finalAccuracy');
const finalChars = document.getElementById('finalChars');
const finalErrors = document.getElementById('finalErrors');
const resultsBest = document.getElementById('resultsBest');
const tryAgainBtn = document.getElementById('tryAgainBtn');

let text = '';
let timeLimit = 60;
let timeLeft = 60;
let timerId = null;
let started = false;
let finished = false;
let typedChars = 0;
let errorCount = 0;

function pickText() {
  return TEXTS[Math.floor(Math.random() * TEXTS.length)];
}

function renderText() {
  textDisplay.innerHTML = '';
  text.split('').forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'char pending';
    span.textContent = ch;
    span.dataset.index = i;
    textDisplay.appendChild(span);
  });
}

function currentChars() {
  return [...textDisplay.children];
}

function startTimer() {
  started = true;
  timerId = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft;
    timerEl.classList.toggle('low', timeLeft <= 10);
    if (timeLeft <= 0) finish();
  }, 1000);
}

function calculateWpm() {
  const minutes = (timeLimit - timeLeft) / 60;
  if (minutes <= 0) return 0;
  return Math.round(typedChars / 5 / minutes);
}

function reset() {
  clearInterval(timerId);
  text = pickText();
  renderText();
  timeLimit = Number(durationSelect.value);
  timeLeft = timeLimit;
  started = false;
  finished = false;
  typedChars = 0;
  errorCount = 0;

  typeInput.value = '';
  typeInput.disabled = false;
  wpmEl.textContent = '0';
  accuracyEl.textContent = '100%';
  timerEl.textContent = timeLeft;
  timerEl.classList.remove('low');
  errorsEl.textContent = '0';
  progressBar.style.width = '0%';
  results.hidden = true;

  updateCurrentChar(0);
  typeInput.focus();
}

function updateCurrentChar(index) {
  currentChars().forEach((c) => c.classList.remove('current'));
  const chars = currentChars();
  if (chars[index]) chars[index].classList.add('current');
}

function handleInput() {
  if (finished) return;
  if (!started) startTimer();

  const value = typeInput.value;
  const chars = currentChars();
  let errors = 0;

  chars.forEach((span, i) => {
    span.classList.remove('correct', 'wrong', 'pending');
    if (i < value.length) {
      if (value[i] === text[i]) {
        span.classList.add('correct');
      } else {
        span.classList.add('wrong');
        errors++;
      }
    } else {
      span.classList.add('pending');
    }
  });

  typedChars = value.length;
  errorCount = errors;
  errorsEl.textContent = errors;

  const correctSoFar = chars.filter((c) => c.classList.contains('correct')).length;
  const accuracy = value.length === 0 ? 100 : Math.round((correctSoFar / value.length) * 100);
  accuracyEl.textContent = accuracy + '%';

  wpmEl.textContent = calculateWpm();
  progressBar.style.width = `${(value.length / text.length) * 100}%`;
  updateCurrentChar(value.length);

  if (value.length >= text.length) finish();
}

function finish() {
  if (finished) return;
  finished = true;
  clearInterval(timerId);
  typeInput.disabled = true;

  const elapsedMinutes = Math.max((timeLimit - timeLeft) / 60, 1 / 60);
  const wpm = Math.round(typedChars / 5 / elapsedMinutes);
  const chars = currentChars();
  const correct = chars.filter((c) => c.classList.contains('correct')).length;
  const accuracy = typedChars === 0 ? 0 : Math.round((correct / typedChars) * 100);

  finalWpm.textContent = wpm;
  finalAccuracy.textContent = accuracy + '%';
  finalChars.textContent = typedChars;
  finalErrors.textContent = errorCount;

  if (wpm >= 80) { resultsEmoji.textContent = '🔥'; resultsTitle.textContent = 'Blazing fast!'; }
  else if (wpm >= 60) { resultsEmoji.textContent = '🚀'; resultsTitle.textContent = 'Great speed!'; }
  else if (wpm >= 40) { resultsEmoji.textContent = '👍'; resultsTitle.textContent = 'Solid work!'; }
  else { resultsEmoji.textContent = '🌱'; resultsTitle.textContent = 'Keep practicing!'; }

  const best = Number(localStorage.getItem(BEST_KEY) || 0);
  if (wpm > best) {
    localStorage.setItem(BEST_KEY, String(wpm));
    resultsBest.textContent = `New personal best! Previous: ${best} WPM`;
  } else {
    resultsBest.textContent = `Personal best: ${best} WPM`;
  }

  results.hidden = false;
}

typeInput.addEventListener('input', handleInput);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    reset();
  }
  if (e.key === 'Escape' && !results.hidden) {
    results.hidden = true;
  }
});

typeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') e.preventDefault();
});

restartBtn.addEventListener('click', reset);
nextBtn.addEventListener('click', reset);
tryAgainBtn.addEventListener('click', reset);

durationSelect.addEventListener('change', reset);

reset();
