// First letter: the game shows a picture and says the word.
// The child finds the first letter of the word.

import { lang, t, wordsFor, firstLetter, upper } from '../i18n.js';
import { sfx, speak } from '../audio.js';
import { recordAttempt, recordRound, chooseLetters } from '../progress.js';
import { artSvg } from '../art.js';
import { html, makeMascot, gameBar, celebrate, roundEnd, shuffle, wait, letterSvg, colorFor, pick, flyStar, center, bounce } from './shared.js';

const ROUND = 6;

export default function start(root) {
  const L = lang();
  const code = L.code;
  const withWords = L.alphabet.filter((l) => wordsFor(l).length);
  const bar = gameBar(t('games.first'));
  const mascot = makeMascot();
  const screen = html('<div class="screen game first"></div>');
  const stage = html('<div class="first-stage"><div class="picture"></div><div class="choices"></div></div>');
  screen.append(bar.el, stage, mascot.el);
  root.appendChild(screen);
  const picture = stage.querySelector('.picture');
  const choices = stage.querySelector('.choices');
  let alive = true;

  async function playRound() {
    const letters = chooseLetters(code, withWords, ROUND, 'recog');
    let stars = 0;
    for (let i = 0; i < letters.length && alive; i++) {
      bar.setDots(i, ROUND);
      if (await playOne(pick(wordsFor(letters[i])))) stars++;
    }
    if (!alive) return;
    bar.setDots(ROUND, ROUND);
    recordRound(code, 'first');
    if ((await roundEnd(screen, mascot, Math.ceil(stars / 2))) === 'again' && alive) playRound();
  }

  function playOne(w) {
    return new Promise((resolve) => {
      const target = firstLetter(w.word);
      picture.innerHTML = `${artSvg(w.art, 'art big')}<div class="word-label"></div>`;
      // Show the word with an empty box for the first letter.
      picture.querySelector('.word-label').innerHTML = `<span class="gap">?</span>${[...upper(w.word)].slice(1).join('')}`;
      const prompt = () => mascot.say(L.say.firstLetter(w.word), `first:${w.word}`);
      bar.onListen(prompt);
      picture.onclick = () => speak(w.word, `word:${w.word}`);
      prompt();
      const others = new Set();
      while (others.size < 2) {
        const l = pick(L.alphabet);
        if (l !== target) others.add(l);
      }
      let firstTry = true;
      let done = false;
      choices.innerHTML = '';
      for (const letter of shuffle([target, ...others])) {
        const b = html(`<button class="choice" style="--c:${colorFor(letter)}" aria-label="${letter}">${letterSvg(letter, { color: colorFor(letter), width: 15 })}</button>`);
        b.addEventListener('click', async () => {
          if (done) return;
          if (letter === target) {
            done = true;
            if (firstTry) {
              recordAttempt(code, { game: 'first', letter: target, correct: true, word: w.word });
              flyStar(...center(b));
            }
            b.classList.add('right');
            picture.querySelector('.gap').outerHTML = `<b style="color:${colorFor(target)}">${target}</b>`;
            await celebrate(mascot, b);
            await speak(L.say.letterAsIn(L.letterNames[target], w.word), `as:${target}:${w.word}`);
            await wait(300);
            resolve(firstTry);
          } else {
            sfx('oops');
            bounce(b, 'wobble');
            mascot.sad();
            if (firstTry) recordAttempt(code, { game: 'first', letter: target, correct: false, chosen: letter, word: w.word });
            firstTry = false;
            speak(L.letterNames[letter], `letter:${letter}`);
          }
        });
        choices.appendChild(b);
      }
    });
  }

  playRound();
  return () => { alive = false; };
}
