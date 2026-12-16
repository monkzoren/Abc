// Tests for the letter recognizer and the tracing check.
// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LETTER_STROKES, strokesFor } from '../js/letters/strokes.js';
import { makeLetterRecognizer, judgeDrawing, scoreTrace } from '../js/recognizer.js';

const LETTERS = Object.keys(LETTER_STROKES);

// A small random generator with a seed, so that the tests always give the same result.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Make a "child-like" copy of a letter: skew, rotate, add noise, change stroke order and direction. */
function wobble(strokes, rand, amount = 1) {
  const rot = (rand() - 0.5) * 0.25 * amount; // About +/- 7 degrees.
  const sx = 1 + (rand() - 0.5) * 0.3 * amount;
  const sy = 1 + (rand() - 0.5) * 0.3 * amount;
  const shear = (rand() - 0.5) * 0.2 * amount;
  const noise = 0.025 * amount;
  const out = strokes.map((s) => {
    const pts = s.map(([x, y]) => {
      let px = (x - 0.5) * sx + shear * (y - 0.5);
      let py = (y - 0.5) * sy;
      const rx = px * Math.cos(rot) - py * Math.sin(rot);
      const ry = px * Math.sin(rot) + py * Math.cos(rot);
      return [rx + 0.5 + (rand() - 0.5) * noise, ry + 0.5 + (rand() - 0.5) * noise];
    });
    return rand() < 0.5 ? pts.reverse() : pts;
  });
  return out.sort(() => rand() - 0.5);
}

test('every letter has strokes with valid points', () => {
  for (const letter of LETTERS) {
    const strokes = strokesFor(letter);
    assert.ok(strokes.length > 0, letter);
    for (const s of strokes) {
      assert.ok(s.length >= 2, `${letter} has a stroke with less than 2 points`);
      for (const [x, y] of s) {
        assert.ok(x >= -0.01 && x <= 1.01 && y >= -0.01 && y <= 1.01, `${letter} point out of box`);
      }
    }
  }
});

test('the recognizer finds each clean template', () => {
  const r = makeLetterRecognizer(LETTERS, strokesFor);
  for (const letter of LETTERS) {
    const [best] = r.recognize(strokesFor(letter));
    assert.equal(best.name, letter);
  }
});

test('the recognizer accepts most wobbly, child-like letters', () => {
  const r = makeLetterRecognizer(LETTERS, strokesFor);
  const rand = rng(42);
  let ok = 0;
  let total = 0;
  const misses = [];
  for (const letter of LETTERS) {
    for (let i = 0; i < 8; i++) {
      const drawing = wobble(strokesFor(letter), rand);
      const res = judgeDrawing(r, drawing, letter);
      total++;
      if (res.ok) ok++;
      else misses.push(`${letter}->${res.best}`);
    }
  }
  const rate = ok / total;
  assert.ok(rate >= 0.9, `accept rate ${rate.toFixed(2)} misses: ${misses.join(' ')}`);
});

test('the recognizer rejects a different letter', () => {
  const r = makeLetterRecognizer(LETTERS, strokesFor);
  const pairs = [['O', 'X'], ['A', 'L'], ['T', 'S'], ['H', 'O'], ['Å', 'Z']];
  for (const [drawn, target] of pairs) {
    assert.equal(judgeDrawing(r, strokesFor(drawn), target).ok, false, `${drawn} as ${target}`);
  }
});

test('a good trace passes and a scribble fails', () => {
  const rand = rng(7);
  for (const letter of LETTERS) {
    const template = strokesFor(letter);
    const good = scoreTrace(template, wobble(template, rand, 0.4));
    assert.ok(good.ok, `${letter} good trace failed: ${JSON.stringify(good)}`);
  }
  const scribble = [[[0.1, 0.1], [0.2, 0.15], [0.15, 0.2], [0.12, 0.12]]];
  assert.equal(scoreTrace(strokesFor('M'), scribble).ok, false);
  // Half a letter is not enough.
  assert.equal(scoreTrace(strokesFor('H'), [strokesFor('H')[0]]).ok, false);
});
