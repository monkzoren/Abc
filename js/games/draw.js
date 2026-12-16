// Draw it yourself: the child draws a letter with no guide.
// The $P recognizer finds the letter that the drawing looks like most.

import { lang, t, drawableLetters, exampleWord } from '../i18n.js';
import { sfx } from '../audio.js';
import { strokesFor } from '../letters/strokes.js';
import { makeLetterRecognizer, judgeDrawing } from '../recognizer.js';
import { recordAttempt, recordRound, chooseLetters } from '../progress.js';
import { createPad } from '../pad.js';
import { artSvg } from '../art.js';
import { html, makeMascot, gameBar, celebrate, roundEnd, wait, icon, letterSvg, colorFor, flyStar, center } from './shared.js';

const ROUND = 4;
const PAUSE_MS = 1300; // The game checks the drawing after this pause.

export default function start(root, params = {}) {
  const L = lang();
  const code = L.code;
  const letters = drawableLetters();
  const recognizer = makeLetterRecognizer(letters, strokesFor);
  const bar = gameBar(t('games.draw'));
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
  let timer = null;
  let check = () => {};
  const pad = createPad({
    onStrokeStart: () => clearTimeout(timer),
    onStrokeEnd: () => { clearTimeout(timer); timer = setTimeout(() => check(), PAUSE_MS); },
  });
  stage.querySelector('.pad-wrap').appendChild(pad.el);

  let target = null;
  stage.querySelector('.clear').addEventListener('click', () => { sfx('tap'); clearTimeout(timer); pad.clear(); });
  stage.querySelector('.hint').addEventListener('click', () => {
    sfx('tap');
    if (!target) return;
    pad.showGuide(target, { faint: true });
    pad.playHint(target);
  });

  async function playRound() {
    const list = params.letter ? [params.letter] : chooseLetters(code, letters, ROUND, 'draw');
    let stars = 0;
    for (let i = 0; i < list.length && alive; i++) {
      bar.setDots(i, list.length);
      if (await playOne(list[i])) stars++;
    }
    if (!alive) return;
    bar.setDots(list.length, list.length);
    recordRound(code, 'draw');
    params = {};
    if ((await roundEnd(screen, mascot, stars)) === 'again' && alive) playRound();
  }

  function playOne(letter) {
    return new Promise((resolve) => {
      target = letter;
      pad.clear();
      pad.hideGuide();
      pad.setEnabled(true);
      const w = exampleWord(letter);
      model.innerHTML = `<div class="model-card" style="--c:${colorFor(letter)}">${letterSvg(letter, { color: colorFor(letter), width: 14 })}
        ${w ? artSvg(w.art, 'art small') : ''}</div>`;
      const prompt = () => mascot.say(L.say.drawLetter(letter), `draw:${letter}`, L.say.drawLetter(L.letterNames[letter]));
      bar.onListen(prompt);
      prompt();
      let fails = 0;
      check = async () => {
        const strokes = pad.strokes();
        if (!strokes.length || !alive) return;
        const res = judgeDrawing(recognizer, strokes, letter);
        if (res.ok) {
          check = () => {};
          pad.setEnabled(false);
          recordAttempt(code, { game: 'draw', letter, correct: true });
          pad.showGuide(letter, { faint: true });
          if (fails === 0) flyStar(...center(pad.el));
          await celebrate(mascot, pad.el);
          await wait(500);
          resolve(fails === 0);
        } else {
          fails++;
          recordAttempt(code, { game: 'draw', letter, correct: false, chosen: res.best });
          sfx('oops');
          mascot.sad();
          pad.setEnabled(false);
          await Promise.all([mascot.say(L.say.looksLike(res.best), null, L.say.looksLike(L.letterNames[res.best])), wait(1400)]);
          if (!alive) return;
          pad.clear();
          pad.setEnabled(true);
          // After two misses, show a faint guide to help the child.
          if (fails >= 2) { pad.showGuide(letter, { faint: true }); pad.playHint(letter); }
        }
      };
    });
  }

  playRound();
  return () => { alive = false; clearTimeout(timer); pad.destroy(); };
}
