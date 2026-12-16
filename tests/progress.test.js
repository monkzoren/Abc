// Tests for progress and statistics.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  _resetAll, recordAttempt, starsFor, summary, chooseLetters, touchSession, addPlayTime,
} from '../js/progress.js';

const ABC = ['A', 'B', 'C', 'Æ', 'Ø', 'Å'];

beforeEach(() => _resetAll());

test('stars come from recognition, tracing and drawing', () => {
  for (let i = 0; i < 3; i++) recordAttempt('no', { game: 'balloons', letter: 'Å', correct: true });
  assert.equal(starsFor('no', 'Å'), 1);
  recordAttempt('no', { game: 'trace', letter: 'Å', correct: true });
  recordAttempt('no', { game: 'trace', letter: 'Å', correct: true });
  assert.equal(starsFor('no', 'Å'), 2);
  recordAttempt('no', { game: 'draw', letter: 'Å', correct: true });
  assert.equal(starsFor('no', 'Å'), 3);
  assert.equal(starsFor('en', 'A'), 0, 'each language has its own progress');
});

test('summary finds trouble letters and confusions', () => {
  for (let i = 0; i < 4; i++) recordAttempt('no', { game: 'balloons', letter: 'B', correct: false, chosen: 'D' });
  recordAttempt('no', { game: 'balloons', letter: 'A', correct: true });
  const s = summary('no', ABC);
  assert.equal(s.attempts, 5);
  assert.equal(s.correct, 1);
  assert.equal(s.trouble[0].letter, 'B');
  assert.deepEqual(s.confusions[0], { target: 'B', chosen: 'D', n: 4 });
});

test('sessions and play time are counted', () => {
  touchSession('no', 10_000_000_000);
  touchSession('no', 10_000_000_000 + 60_000); // Same session.
  touchSession('no', 10_000_000_000 + 2 * 60 * 60 * 1000); // New session.
  addPlayTime('no', 120);
  const s = summary('no', ABC);
  assert.equal(s.sessions, 2);
  assert.equal(s.totalSeconds, 120);
  assert.equal(s.last7[6].minutes, 2);
});

test('chooseLetters gives different letters and prefers weak letters', () => {
  for (let i = 0; i < 10; i++) recordAttempt('no', { game: 'balloons', letter: 'A', correct: true });
  for (let i = 0; i < 10; i++) recordAttempt('no', { game: 'balloons', letter: 'B', correct: false });
  const picks = chooseLetters('no', ABC, 3, 'recog');
  assert.equal(new Set(picks).size, 3);
  let a = 0, b = 0;
  for (let i = 0; i < 300; i++) {
    const [first] = chooseLetters('no', ['A', 'B'], 1, 'recog');
    if (first === 'A') a++; else b++;
  }
  assert.ok(b > a * 1.5, `weak letter B must come first more often (A=${a}, B=${b})`);
});
