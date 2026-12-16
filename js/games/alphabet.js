// The letters: a board with all letters. The child taps a letter to hear it
// and to see a word that starts with it. The stars show the progress.

import { lang, t, exampleWord, upper } from '../i18n.js';
import { sfx } from '../audio.js';
import { starsFor } from '../progress.js';
import { artSvg } from '../art.js';
import { strokesFor } from '../letters/strokes.js';
import { go } from '../nav.js';
import { html, makeMascot, gameBar, letterSvg, colorFor, icon, bounce } from './shared.js';

export default function start(root) {
  const L = lang();
  const code = L.code;
  const bar = gameBar(t('games.alphabet'));
  bar.el.querySelector('.dots').remove();
  const mascot = makeMascot();
  const screen = html('<div class="screen game alphabet"></div>');
  const grid = html('<div class="letter-grid"></div>');
  screen.append(bar.el, grid, mascot.el);
  root.appendChild(screen);
  bar.onListen(() => mascot.say(L.say.welcome));

  for (const letter of L.alphabet) {
    const stars = starsFor(code, letter);
    const card = html(`<button class="letter-card" style="--c:${colorFor(letter)}" aria-label="${letter}">
      ${letterSvg(letter, { color: colorFor(letter), width: 14 })}
      <span class="card-stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></span></button>`);
    card.addEventListener('click', () => { sfx('tap'); bounce(card); openLetter(letter); });
    grid.appendChild(card);
  }

  function openLetter(letter) {
    const w = exampleWord(letter);
    const name = L.letterNames[letter];
    const text = w ? L.say.letterAsIn(name, w.word) : name;
    const canDraw = Boolean(strokesFor(letter));
    const detail = html(`<div class="letter-detail" role="dialog">
      <div class="detail-card" style="--c:${colorFor(letter)}">
        <div class="detail-letter">${letterSvg(letter, { color: colorFor(letter), width: 12 })}</div>
        ${w ? `<div class="detail-word">${artSvg(w.art, 'art')}<span>${upper(w.word)}</span></div>` : ''}
        <div class="detail-buttons">
          <button class="round-btn big say" aria-label="${t('listen')}">${icon('speaker')}</button>
          ${canDraw ? `<button class="pill go-trace">✏️ ${t('games.trace')}</button>
          <button class="pill go-draw">🖍️ ${t('games.draw')}</button>` : ''}
        </div>
      </div></div>`);
    const shown = w ? L.say.letterAsIn(letter, upper(w.word)) : letter;
    const sayIt = () => mascot.say(shown, w ? `as:${letter}:${w.word}` : `letter:${letter}`, text);
    detail.querySelector('.say').addEventListener('click', (e) => { e.stopPropagation(); sayIt(); });
    detail.querySelector('.go-trace')?.addEventListener('click', () => go('trace', { letter }));
    detail.querySelector('.go-draw')?.addEventListener('click', () => go('draw', { letter }));
    detail.addEventListener('click', (e) => { if (e.target === detail) detail.remove(); });
    screen.appendChild(detail);
    sayIt();
  }

  return () => {};
}
