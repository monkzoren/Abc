// The start point of the game: the home screen and the screen router.
//
// Routes (in the URL hash):
//   #/                      home screen
//   #/play/<game>?letter=X  a game (letter is optional)
//   #/parents               the page for parents

import { LANGS, setLang, lang, t } from './i18n.js';
import { settings, updateSettings, touchSession, addPlayTime, totalStars } from './progress.js';
import { unlockAudio, setSoundEnabled, soundEnabled, refreshVoice, stopSpeech, sfx } from './audio.js';
import { html, icon, makeMascot, letterSvg, colorFor, bounce } from './ui.js';
import { artSvg } from './art.js';
import alphabet from './games/alphabet.js';
import balloons from './games/balloons.js';
import trace from './games/trace.js';
import draw from './games/draw.js';
import first from './games/first.js';
import spell from './games/spell.js';
import parents from './games/parents.js';

const GAMES = { alphabet, balloons, trace, draw, first, spell };

// The picture on each game button on the home screen.
const GAME_ICON = {
  alphabet: () => `<span class="tile-abc">${['A', 'B', 'C'].map((l) => letterSvg(l, { color: colorFor(l), width: 16 })).join('')}</span>`,
  balloons: () => `<span class="tile-balloon">${letterSvg('B', { color: '#fff', width: 16 })}</span>`,
  trace: () => `<span class="tile-trace">${letterSvg('S', { color: '#4c6ef5', width: 14 })}</span>`,
  draw: () => `<span class="tile-draw">✏️</span>`,
  first: () => artSvg('cat', 'art'),
  spell: () => artSvg('sun', 'art'),
};

const app = document.getElementById('app');
let cleanup = null;

function applySettings() {
  setLang(settings().lang);
  setSoundEnabled(settings().sound);
  refreshVoice();
  document.title = t('title');
}

function home() {
  const L = lang();
  const mascot = makeMascot();
  const stars = totalStars(L.code, L.alphabet);
  const el = html(`<div class="screen home">
    <header class="home-top">
      <div class="star-count" aria-label="${t('stars')}">★ ${stars}</div>
      <div class="home-opts">
        <button class="pill lang">${Object.values(LANGS).map((p) => `<span class="${p.code === L.code ? 'on' : ''}">${p.name}</span>`).join('')}</button>
        <button class="round-btn sound" aria-label="${t('sound')}">${icon(soundEnabled() ? 'sound' : 'mute')}</button>
      </div>
    </header>
    <h1 class="logo">${[...t('title')].map((ch, i) => (ch === ' ' ? ' ' : `<span style="--i:${i};color:${colorFor(ch.toLocaleUpperCase())}">${ch}</span>`)).join('')}</h1>
    <nav class="game-tiles">
      ${Object.keys(GAMES).map((id, i) => `<a class="game-tile" href="#/play/${id}" style="--i:${i}">
        <span class="tile-pic">${GAME_ICON[id]()}</span><span class="tile-name">${t('games.' + id)}</span></a>`).join('')}
    </nav>
    <a class="parents-link" href="#/parents">${icon('lock')} ${t('parents')}</a>
  </div>`);
  el.appendChild(mascot.el);
  el.querySelector('.lang').addEventListener('click', () => {
    const codes = Object.keys(LANGS);
    const next = codes[(codes.indexOf(L.code) + 1) % codes.length];
    updateSettings({ lang: next });
    applySettings();
    route();
  });
  el.querySelector('.sound').addEventListener('click', (e) => {
    updateSettings({ sound: !soundEnabled() });
    setSoundEnabled(settings().sound);
    e.currentTarget.innerHTML = icon(soundEnabled() ? 'sound' : 'mute');
    sfx('tap');
  });
  mascot.el.addEventListener('click', () => { bounce(mascot.el); mascot.say(L.say.welcome); });
  app.appendChild(el);
  setTimeout(() => mascot.say(L.say.welcome), 300);
  return () => {};
}

function route() {
  if (cleanup) cleanup();
  stopSpeech();
  app.innerHTML = '';
  const hash = location.hash.replace(/^#\/?/, '');
  const [pathPart, query = ''] = hash.split('?');
  const parts = pathPart.split('/');
  const params = Object.fromEntries(new URLSearchParams(query));
  if (parts[0] === 'play' && GAMES[parts[1]]) {
    cleanup = GAMES[parts[1]](app, params);
  } else if (parts[0] === 'parents') {
    cleanup = parents(app);
  } else {
    cleanup = home();
  }
  window.scrollTo(0, 0);
}

// Count play time: add 5 seconds for each 5 seconds when the page is visible
// and the child touched the screen in the last minute.
let lastInput = Date.now();
['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => {
  lastInput = Date.now();
  unlockAudio();
}, { passive: true }));
setInterval(() => {
  if (document.visibilityState === 'visible' && Date.now() - lastInput < 60_000 && !location.hash.startsWith('#/parents')) {
    addPlayTime(lang().code, 5);
  }
}, 5000);

// Stop the browser from zooming on a double tap or a pinch, because children tap fast.
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', (e) => e.preventDefault());

applySettings();
touchSession(lang().code);
addEventListener('hashchange', route);
route();
