// Progress and statistics.
//
// The game keeps all data on the device (localStorage). It does not send
// data to a server. Each language has its own progress.
//
// Data shape (version 1):
// {
//   version: 1,
//   settings: { lang: 'no', sound: true },
//   progress: {
//     no: {
//       letters:    { A: { recog: {a, c}, trace: {a, c}, draw: {a, c} } },
//       words:      { katt: { a, c } },
//       games:      { balloons: { a, c, rounds } },
//       confusions: { 'B>D': 3 },   // target > what the child chose
//       days:       { '2026-12-16': seconds },
//       sessions:   4,
//       lastActive: 1734360000000,
//     }
//   }
// }
// "a" is the number of attempts. "c" is the number of correct attempts.

const KEY = 'bokstavlek.v1';
const SESSION_GAP_MS = 30 * 60 * 1000;

// Each game trains one skill. The stars of a letter come from the skills.
export const GAME_SKILL = {
  balloons: 'recog',
  first: 'recog',
  trace: 'trace',
  draw: 'draw',
  spell: 'recog',
};

// The number of correct answers that give each star.
export const STAR_RULES = [
  { skill: 'recog', need: 3 },
  { skill: 'trace', need: 2 },
  { skill: 'draw', need: 1 },
];

function emptyState() {
  return { version: 1, settings: { lang: 'no', sound: true }, progress: {} };
}

function emptyProgress() {
  return { letters: {}, words: {}, games: {}, confusions: {}, days: {}, sessions: 0, lastActive: 0 };
}

const memoryStore = {};
const store = typeof localStorage !== 'undefined' ? localStorage : {
  getItem: (k) => memoryStore[k] ?? null,
  setItem: (k, v) => { memoryStore[k] = v; },
  removeItem: (k) => { delete memoryStore[k]; },
};

let state = load();

function load() {
  try {
    const raw = store.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === 1) return { ...emptyState(), ...s };
    }
  } catch { /* Bad data. Start again with empty data. */ }
  return emptyState();
}

function save() {
  try { store.setItem(KEY, JSON.stringify(state)); } catch { /* Storage is full or blocked. */ }
}

export function settings() {
  return state.settings;
}

export function updateSettings(patch) {
  Object.assign(state.settings, patch);
  save();
}

/** Give the progress for a language. Make it if it does not exist. */
export function progressFor(code) {
  if (!state.progress[code]) state.progress[code] = emptyProgress();
  return state.progress[code];
}

function counter(obj, key) {
  if (!obj[key]) obj[key] = { a: 0, c: 0 };
  return obj[key];
}

export function today(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Start a session if the child was not active for some time. */
export function touchSession(code, now = Date.now()) {
  const p = progressFor(code);
  if (now - p.lastActive > SESSION_GAP_MS) p.sessions++;
  p.lastActive = now;
  save();
}

/** Add play time (in seconds) to today. */
export function addPlayTime(code, seconds, now = new Date()) {
  const p = progressFor(code);
  const day = today(now);
  p.days[day] = (p.days[day] || 0) + seconds;
  p.lastActive = now.getTime();
  save();
}

/**
 * Record one answer.
 * game    - game id (balloons, first, trace, draw, spell)
 * letter  - the target letter (or null)
 * correct - true or false
 * chosen  - what the child chose, if it was wrong (a letter), or null
 * word    - the target word for the word games, or null
 */
export function recordAttempt(code, { game, letter = null, correct, chosen = null, word = null }) {
  const p = progressFor(code);
  const g = counter(p.games, game);
  g.a++;
  if (correct) g.c++;
  if (letter) {
    if (!p.letters[letter]) p.letters[letter] = {};
    const skill = GAME_SKILL[game] || 'recog';
    const s = counter(p.letters[letter], skill);
    s.a++;
    if (correct) s.c++;
    if (!correct && chosen && chosen !== letter) {
      const k = `${letter}>${chosen}`;
      p.confusions[k] = (p.confusions[k] || 0) + 1;
    }
  }
  if (word) {
    const w = counter(p.words, word);
    w.a++;
    if (correct) w.c++;
  }
  p.lastActive = Date.now();
  save();
}

export function recordRound(code, game) {
  const p = progressFor(code);
  const g = counter(p.games, game);
  g.rounds = (g.rounds || 0) + 1;
  save();
}

/** Give the number of stars (0 to 3) for a letter. */
export function starsFor(code, letter) {
  const l = progressFor(code).letters[letter] || {};
  let stars = 0;
  for (const rule of STAR_RULES) {
    if ((l[rule.skill]?.c || 0) >= rule.need) stars++;
  }
  return stars;
}

export function totalStars(code, alphabet) {
  return alphabet.reduce((sum, l) => sum + starsFor(code, l), 0);
}

/** Give the accuracy (0..1) of a letter for a skill, or of all skills. */
export function accuracy(code, letter, skill) {
  const l = progressFor(code).letters[letter] || {};
  const skills = skill ? [skill] : Object.keys(l);
  let a = 0, c = 0;
  for (const s of skills) { a += l[s]?.a || 0; c += l[s]?.c || 0; }
  return a ? c / a : null;
}

/**
 * Pick n letters to practise. Letters with few stars and with low accuracy
 * come more often. The list has no repeats if possible.
 */
export function chooseLetters(code, alphabet, n, skill, rand = Math.random) {
  const weights = alphabet.map((letter) => {
    const l = progressFor(code).letters[letter] || {};
    const s = l[skill] || { a: 0, c: 0 };
    const acc = s.a ? s.c / s.a : 0.5;
    const stars = starsFor(code, letter);
    return 1 + (1 - acc) * 3 + (3 - stars) + (s.a === 0 ? 1 : 0);
  });
  const chosen = [];
  const pool = alphabet.map((l, i) => ({ l, w: weights[i] }));
  while (chosen.length < n && pool.length) {
    const total = pool.reduce((sum, x) => sum + x.w, 0);
    let r = rand() * total;
    let idx = 0;
    while (idx < pool.length - 1 && r > pool[idx].w) { r -= pool[idx].w; idx++; }
    chosen.push(pool[idx].l);
    pool.splice(idx, 1);
  }
  while (chosen.length < n) chosen.push(alphabet[Math.floor(rand() * alphabet.length)]);
  return chosen;
}

/** Make a summary for the stats page. */
export function summary(code, alphabet) {
  const p = progressFor(code);
  const totalSeconds = Object.values(p.days).reduce((a, b) => a + b, 0);
  let a = 0, c = 0;
  for (const g of Object.values(p.games)) { a += g.a; c += g.c; }
  const letters = alphabet.map((letter) => {
    const l = p.letters[letter] || {};
    const att = Object.values(l).reduce((sum, s) => sum + s.a, 0);
    const cor = Object.values(l).reduce((sum, s) => sum + s.c, 0);
    return { letter, stars: starsFor(code, letter), attempts: att, correct: cor, accuracy: att ? cor / att : null };
  });
  const trouble = letters
    .filter((l) => l.attempts >= 3 && l.accuracy < 0.7)
    .sort((x, y) => x.accuracy - y.accuracy)
    .slice(0, 6);
  const confusions = Object.entries(p.confusions)
    .map(([k, n]) => { const [target, chosen] = k.split('>'); return { target, chosen, n }; })
    .sort((x, y) => y.n - x.n)
    .slice(0, 6);
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = today(d);
    last7.push({ day: key, date: d, minutes: Math.round((p.days[key] || 0) / 6) / 10 });
  }
  return {
    totalSeconds,
    sessions: p.sessions,
    daysActive: Object.keys(p.days).length,
    attempts: a,
    correct: c,
    accuracy: a ? c / a : null,
    mastered: letters.filter((l) => l.stars === 3).length,
    letters,
    games: p.games,
    words: p.words,
    trouble,
    confusions,
    last7,
  };
}

export function resetProgress(code) {
  state.progress[code] = emptyProgress();
  save();
}

export function exportData() {
  return JSON.stringify(state, null, 2);
}

/** Only for the tests: clear all data. */
export function _resetAll() {
  state = emptyState();
  save();
}
