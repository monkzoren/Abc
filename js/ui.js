// Shared parts of the user interface: letter drawings, the mascot,
// the speech bubble, confetti and the game top bar.

import { strokesFor } from './letters/strokes.js';
import { t, lang, pick } from './i18n.js';
import { speak, sfx } from './audio.js';

/** Make a DOM element from an HTML string. */
export function html(str) {
  const tpl = document.createElement('template');
  tpl.innerHTML = str.trim();
  return tpl.content.firstElementChild;
}

export function strokePath(stroke, size = 100) {
  return stroke.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * size).toFixed(1)} ${(y * size).toFixed(1)}`).join(' ');
}

/**
 * Draw a letter as SVG from its stroke template. All letters in the game
 * use this drawing, so they look the same as the tracing guide.
 */
export function letterSvg(letter, { color = 'currentColor', width = 13, className = 'letter-svg' } = {}) {
  const strokes = strokesFor(letter);
  if (!strokes) return `<span class="${className}">${letter}</span>`;
  const paths = strokes.map((s) => `<path d="${strokePath(s)}"/>`).join('');
  return `<svg class="${className}" viewBox="-18 -18 136 136" aria-label="${letter}" role="img">` +
    `<g fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
}

// The colors that the game uses for letters and tiles.
export const PALETTE = ['#ff5d5d', '#ffa94d', '#f5b700', '#40c057', '#22b8cf', '#4c6ef5', '#ae3ec9', '#f06595'];

export function colorFor(letter) {
  const i = lang().alphabet.indexOf(letter);
  return PALETTE[(i < 0 ? letter.charCodeAt(0) : i) % PALETTE.length];
}

/** The mascot: a friendly, round letter monster. */
export function mascotSvg() {
  return `<svg class="mascot-svg" viewBox="0 0 120 120" aria-hidden="true">
    <ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".12"/>
    <path d="M60 14 q42 0 44 50 q0 44 -44 44 q-44 0 -44 -44 q2 -50 44 -50z" fill="#7c5cff" stroke="#3b2f4a" stroke-width="4"/>
    <path d="M40 18 l-6 -14 l16 8z M80 18 l6 -14 l-16 8z" fill="#ffd23f" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="60" cy="78" rx="26" ry="20" fill="#b9a8ff"/>
    <g class="mascot-eyes"><circle cx="45" cy="52" r="10" fill="#fff" stroke="#3b2f4a" stroke-width="3"/><circle cx="75" cy="52" r="10" fill="#fff" stroke="#3b2f4a" stroke-width="3"/>
    <circle cx="47" cy="54" r="4.5" fill="#3b2f4a"/><circle cx="77" cy="54" r="4.5" fill="#3b2f4a"/></g>
    <path class="mascot-mouth" d="M48 72 q12 12 24 0" fill="#ff6b9a" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="34" cy="68" r="5" fill="#ff9db5" opacity=".8"/><circle cx="86" cy="68" r="5" fill="#ff9db5" opacity=".8"/>
    <path d="M18 70 q-12 -4 -10 -16 M102 70 q12 -4 10 -16" fill="none" stroke="#3b2f4a" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

/** Make the mascot with a speech bubble. Gives an object to control it. */
export function makeMascot() {
  const el = html(`<div class="mascot"><div class="bubble" aria-live="polite"></div>${mascotSvg()}</div>`);
  const bubble = el.querySelector('.bubble');
  return {
    el,
    /** Show a text in the bubble and say it. The spoken text can be different (for example a letter name). */
    say(text, key, spoken = text) {
      bubble.textContent = text;
      bubble.classList.remove('pop-in');
      void bubble.offsetWidth; // Restart the animation.
      bubble.classList.add('pop-in');
      return speak(spoken, key);
    },
    cheer() { bounce(el, 'cheer'); },
    sad() { bounce(el, 'wobble'); },
  };
}

/** Play a CSS animation class one time. */
export function bounce(el, cls = 'cheer') {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

/** Show confetti from a point on the screen. */
export function confetti(x = innerWidth / 2, y = innerHeight / 2, count = 40) {
  const layer = document.getElementById('fx');
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.className = 'confetti';
    const angle = Math.random() * Math.PI * 2;
    const speed = 120 + Math.random() * 260;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = PALETTE[i % PALETTE.length];
    p.style.setProperty('--dx', `${Math.cos(angle) * speed}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * speed - 120}px`);
    p.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    if (i % 3 === 0) p.style.borderRadius = '50%';
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

/** Show a big star that flies up. */
export function flyStar(x, y) {
  const s = html(`<div class="fly-star" style="left:${x}px;top:${y}px">★</div>`);
  document.getElementById('fx').appendChild(s);
  setTimeout(() => s.remove(), 1200);
}

export function center(el) {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

/** Praise the child: sound, confetti and a random praise text. */
export function celebrate(mascot, el) {
  sfx('good');
  const [x, y] = el ? center(el) : [innerWidth / 2, innerHeight / 2];
  confetti(x, y);
  mascot?.cheer();
  return mascot?.say(pick(lang().say.praise));
}

/**
 * Make the top bar of a game screen.
 * Gives { el, setDots(done, total), onListen(fn) }.
 */
export function gameBar(title) {
  const el = html(`<header class="game-bar">
    <a class="round-btn" href="#home" aria-label="${t('back')}">${icon('home')}</a>
    <h1>${title}</h1>
    <div class="dots" aria-hidden="true"></div>
    <button class="round-btn listen" aria-label="${t('listen')}">${icon('speaker')}</button>
  </header>`);
  const dots = el.querySelector('.dots');
  let listen = () => {};
  el.querySelector('.listen').addEventListener('click', () => { sfx('tap'); listen(); });
  return {
    el,
    setDots(done, total) {
      dots.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('');
    },
    onListen(fn) { listen = fn; },
  };
}

/** Small inline icons. */
export function icon(name) {
  const icons = {
    home: '<path d="M4 12 L12 4 L20 12 M6 10 V20 H18 V10" />',
    speaker: '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" /><path d="M16 9 Q18 12 16 15 M18.5 6.5 Q22 12 18.5 17.5" />',
    eraser: '<path d="M5 15 L14 6 L19 11 L10 20 H6 Z M9 11 L14 16" />',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5 Q10 6.5 12.5 7 Q15 7.5 14.5 10 Q14 11.5 12 12.5 V14"/><circle cx="12" cy="17.2" r=".6"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11 V8 Q8 4 12 4 Q16 4 16 8 V11"/>',
    sound: '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" /><path d="M16 9 Q18 12 16 15" />',
    mute: '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" /><path d="M16 9 L21 15 M21 9 L16 15" />',
    next: '<path d="M6 12 H18 M13 7 L18 12 L13 17" />',
    replay: '<path d="M5 12 A7 7 0 1 0 8 6.5 M5 4 V9 H10" />',
  };
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
}

/** Wait for some milliseconds. */
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Shuffle a list (gives a new list). */
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Show the end-of-round screen with stars. Gives a promise with 'again' or 'home'. */
export function roundEnd(container, mascot, starsWon) {
  sfx('fanfare');
  confetti(innerWidth / 2, innerHeight / 3, 90);
  const el = html(`<div class="round-end">
    <div class="big-stars">${'<span>★</span>'.repeat(Math.max(1, starsWon))}</div>
    <div class="round-end-buttons">
      <button class="big-btn again" aria-label="${t('play')}">${icon('replay')}</button>
      <a class="big-btn home" href="#home" aria-label="${t('back')}">${icon('home')}</a>
    </div>
  </div>`);
  container.appendChild(el);
  mascot?.cheer();
  mascot?.say(pick(lang().say.praise));
  return new Promise((resolve) => {
    el.querySelector('.again').addEventListener('click', () => { sfx('tap'); el.remove(); resolve('again'); });
  });
}
