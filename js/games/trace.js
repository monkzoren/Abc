// Trace the letter: the child follows the guide with a finger.
// The game checks the shape with scoreTrace() from the recognizer.

import { lang, t, drawableLetters, exampleWord } from '../i18n.js';
import { sfx } from '../audio.js';
import { strokesFor } from '../letters/strokes.js';
import { scoreTrace } from '../recognizer.js';
import { recordAttempt, recordRound, chooseLetters } from '../progress.js';
import { createPad } from '../pad.js';
import { artSvg } from '../art.js';
import { html, makeMascot, gameBar, celebrate, roundEnd, wait, icon, letterSvg, colorFor, pick, flyStar, center } from './shared.js';

const ROUND = 4;

export default function start(root, params = {}) {
  const L = lang();
  const code = L.code;
  const bar = gameBar(t('games.trace'));
  const mascot = makeMascot();
  const screen = html(`<div class="screen game drawing"></div>`);
  const stage = html(`<div class="draw-stage">
    <div class="model"></div>
    <div class="pad-wrap"></div>
    <div class="tools">
      <button class="round-btn big clear" aria-label="${t('clear')}">${icon('eraser')}</button>
      <button class="round-btn big hint" aria-label="${t('hint')}">${icon('help')}</button>
    </div></div>`);
  screen.append(bar.el, stage, mascot.el);
  root.appendChild(screen);
  const model = stage.querySelector('.model');
  let alive = true;
  let onEnd = () => {};
  const pad = createPad({ onStrokeEnd: (s) => onEnd(s) });
  stage.querySelector('.pad-wrap').appendChild(pad.el);

  let target = null;
  stage.querySelector('.clear').addEventListener('click', () => { sfx('tap'); pad.clear(); });
  stage.querySelector('.hint').addEventListener('click', () => { sfx('tap'); if (target) pad.playHint(target); });

  async function playRound() {
    const letters = params.letter ? [params.letter] : chooseLetters(code, drawableLetters(), ROUND, 'trace');
    let stars = 0;
    for (let i = 0; i < letters.length && alive; i++) {
      bar.setDots(i, letters.length);
      if (await playOne(letters[i])) stars++;
    }
    if (!alive) return;
    bar.setDots(letters.length, letters.length);
    recordRound(code, 'trace');
    params = {};
    if ((await roundEnd(screen, mascot, stars)) === 'again' && alive) playRound();
  }

  function showModel(letter) {
    const w = exampleWord(letter);
    model.innerHTML = `<div class="model-card" style="--c:${colorFor(letter)}">${letterSvg(letter, { color: colorFor(letter), width: 14 })}
      ${w ? artSvg(w.art, 'art small') : ''}</div>`;
  }

  function playOne(letter) {
    return new Promise((resolve) => {
      target = letter;
      const template = strokesFor(letter);
      pad.clear();
      pad.setEnabled(true);
      pad.showGuide(letter);
      showModel(letter);
      const prompt = () => mascot.say(L.say.traceLetter(letter), `trace:${letter}`, L.say.traceLetter(L.letterNames[letter]));
      bar.onListen(prompt);
      prompt();
      setTimeout(() => alive && target === letter && pad.playHint(letter), 600);
      let fails = 0;
      onEnd = async (strokes) => {
        const score = scoreTrace(template, strokes);
        if (score.ok) {
          pad.setEnabled(false);
          onEnd = () => {};
          recordAttempt(code, { game: 'trace', letter, correct: true });
          const [x, y] = center(pad.el);
          if (fails === 0) flyStar(x, y);
          await celebrate(mascot, pad.el);
          await wait(500);
          resolve(fails === 0);
        } else if (strokes.length >= template.length + 2 || (strokes.length >= template.length && score.precision < 0.5)) {
          fails++;
          recordAttempt(code, { game: 'trace', letter, correct: false });
          sfx('oops');
          mascot.sad();
          mascot.say(pick(L.say.tryAgain));
          await wait(700);
          pad.clear();
          pad.playHint(letter);
        }
      };
    });
  }

  playRound();
  return () => { alive = false; pad.destroy(); };
}
