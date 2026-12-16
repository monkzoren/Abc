// Build the word: the game shows a picture and says the word.
// The child taps the letters in the correct sequence.

import { lang, t, upper } from '../i18n.js';
import { sfx, speak } from '../audio.js';
import { recordAttempt, recordRound, progressFor } from '../progress.js';
import { artSvg } from '../art.js';
import { html, makeMascot, gameBar, celebrate, roundEnd, shuffle, wait, letterSvg, colorFor, pick, flyStar, center, bounce } from './shared.js';

const ROUND = 4;

/** Short words first. Longer words come when the child spells more words correctly. */
function wordPool(L) {
  const spelled = Object.values(progressFor(L.code).words).reduce((n, w) => n + (w.c || 0), 0);
  const maxLen = 3 + Math.floor(spelled / 4);
  const pool = L.words.filter((w) => [...w.word].length <= maxLen);
  return pool.length >= ROUND ? pool : [...L.words].sort((a, b) => a.word.length - b.word.length).slice(0, ROUND * 2);
}

export default function start(root) {
  const L = lang();
  const code = L.code;
  const bar = gameBar(t('games.spell'));
  const mascot = makeMascot();
  const screen = html('<div class="screen game spell"></div>');
  const stage = html('<div class="spell-stage"><div class="picture"></div><div class="slots"></div><div class="tiles"></div></div>');
  screen.append(bar.el, stage, mascot.el);
  root.appendChild(screen);
  const picture = stage.querySelector('.picture');
  const slots = stage.querySelector('.slots');
  const tiles = stage.querySelector('.tiles');
  let alive = true;

  async function playRound() {
    const words = shuffle(wordPool(L)).slice(0, ROUND);
    let stars = 0;
    for (let i = 0; i < words.length && alive; i++) {
      bar.setDots(i, words.length);
      if (await playOne(words[i])) stars++;
    }
    if (!alive) return;
    bar.setDots(words.length, words.length);
    recordRound(code, 'spell');
    if ((await roundEnd(screen, mascot, stars)) === 'again' && alive) playRound();
  }

  function playOne(w) {
    return new Promise((resolve) => {
      const letters = [...upper(w.word)];
      picture.innerHTML = artSvg(w.art, 'art big');
      picture.onclick = () => speak(w.word, `word:${w.word}`);
      const prompt = () => mascot.say(L.say.spellWord(w.word), `spell:${w.word}`);
      bar.onListen(prompt);
      prompt();
      slots.innerHTML = letters.map(() => '<span class="slot"></span>').join('');
      const extra = [];
      while (extra.length < 2) {
        const l = pick(L.alphabet);
        if (!letters.includes(l) && !extra.includes(l)) extra.push(l);
      }
      let pos = 0;
      let mistakes = 0;
      tiles.innerHTML = '';
      for (const letter of shuffle([...letters, ...extra])) {
        const b = html(`<button class="tile" aria-label="${letter}">${letterSvg(letter, { color: colorFor(letter), width: 15 })}</button>`);
        b.addEventListener('click', async () => {
          if (pos >= letters.length || b.disabled) return;
          if (letter === letters[pos]) {
            sfx('pop');
            b.disabled = true;
            b.classList.add('used');
            const slot = slots.children[pos];
            slot.innerHTML = letterSvg(letter, { color: colorFor(letter), width: 15 });
            slot.classList.add('filled');
            pos++;
            if (pos < letters.length) {
              speak(L.letterNames[letter], `letter:${letter}`);
            } else {
              recordAttempt(code, { game: 'spell', correct: mistakes === 0, word: w.word });
              if (mistakes === 0) flyStar(...center(slots));
              await speak(w.word, `word:${w.word}`);
              await celebrate(mascot, slots);
              await wait(400);
              resolve(mistakes === 0);
            }
          } else {
            mistakes++;
            sfx('oops');
            bounce(b, 'wobble');
            mascot.sad();
            // Show the next letter faintly after two mistakes.
            if (mistakes >= 2) slots.children[pos].innerHTML = letterSvg(letters[pos], { color: '#d9d2e9', width: 15 });
          }
        });
        tiles.appendChild(b);
      }
    });
  }

  playRound();
  return () => { alive = false; };
}
