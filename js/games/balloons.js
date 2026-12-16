// Balloon hunt: the game says a letter. The child pops the balloon with that letter.

import { lang, t, pick } from '../i18n.js';
import { sfx, speak } from '../audio.js';
import { recordAttempt, recordRound, chooseLetters } from '../progress.js';
import { html, letterSvg, makeMascot, gameBar, celebrate, roundEnd, shuffle, wait, colorFor, flyStar, center, bounce } from './shared.js';

const ROUND = 6;

// Letters that children often mix up. The game uses them as hard choices.
const LOOK_ALIKE = {
  B: 'PDR', D: 'BOP', P: 'BRF', R: 'PBK', E: 'FB', F: 'EP', O: 'QCØG', Q: 'OØG', C: 'GO',
  G: 'CO', M: 'NW', N: 'MH', W: 'MV', V: 'WY', U: 'VO', I: 'LT', L: 'IT', T: 'IL',
  A: 'ÅÆH', Å: 'AÆ', Æ: 'AE', Ø: 'OQ', K: 'XR', X: 'KY', Y: 'VX', S: 'Z', Z: 'SN',
};

export default function start(root) {
  const L = lang();
  const code = L.code;
  const bar = gameBar(t('games.balloons'));
  const mascot = makeMascot();
  const sky = html('<div class="sky"></div>');
  const screen = html('<div class="screen game balloons"></div>');
  screen.append(bar.el, sky, mascot.el);
  root.appendChild(screen);
  let alive = true;

  function distractors(target, n) {
    const set = new Set();
    const similar = [...(LOOK_ALIKE[target] || '')].filter((l) => L.alphabet.includes(l));
    if (similar.length && Math.random() < 0.7) set.add(pick(similar));
    while (set.size < n) {
      const l = pick(L.alphabet);
      if (l !== target) set.add(l);
    }
    return [...set];
  }

  async function playRound() {
    const targets = chooseLetters(code, L.alphabet, ROUND, 'recog');
    let stars = 0;
    for (let i = 0; i < targets.length && alive; i++) {
      bar.setDots(i, ROUND);
      const ok = await playOne(targets[i]);
      if (ok) stars++;
    }
    if (!alive) return;
    bar.setDots(ROUND, ROUND);
    recordRound(code, 'balloons');
    const again = await roundEnd(screen, mascot, Math.ceil(stars / 2));
    if (again === 'again' && alive) playRound();
  }

  function playOne(target) {
    return new Promise((resolve) => {
      sky.innerHTML = '';
      const name = L.letterNames[target];
      const prompt = () => mascot.say(L.say.findLetter(target), `find:${target}`, L.say.findLetter(name));
      bar.onListen(prompt);
      prompt();
      const letters = shuffle([target, ...distractors(target, 4)]);
      let firstTry = true;
      let done = false;
      letters.forEach((letter, i) => {
        const color = colorFor(letter);
        const b = html(`<button class="balloon" style="--c:${color};--x:${8 + i * 18}%;--d:${7 + Math.random() * 3}s;--delay:-${Math.random() * 6}s" aria-label="${letter}">
          <span class="balloon-body">${letterSvg(letter, { color: '#fff', width: 15 })}</span><span class="balloon-string"></span></button>`);
        b.addEventListener('click', async () => {
          if (done) return;
          if (letter === target) {
            done = true;
            const [x, y] = center(b);
            sfx('pop');
            b.classList.add('popped');
            if (firstTry) {
              recordAttempt(code, { game: 'balloons', letter: target, correct: true });
              flyStar(x, y);
            }
            await celebrate(mascot, b);
            await wait(400);
            resolve(firstTry);
          } else {
            sfx('oops');
            bounce(b, 'wobble');
            mascot.sad();
            if (firstTry) recordAttempt(code, { game: 'balloons', letter: target, correct: false, chosen: letter });
            firstTry = false;
            await speak(L.letterNames[letter], `letter:${letter}`);
            if (!done) prompt();
          }
        });
        sky.appendChild(b);
      });
    });
  }

  playRound();
  return () => { alive = false; };
}
