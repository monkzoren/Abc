// Tests for the language packs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, validatePack, setLang, wordsFor, firstLetter } from '../js/i18n.js';
import { ART } from '../js/art.js';

for (const [code, pack] of Object.entries(LANGS)) {
  test(`language pack "${code}" is complete`, () => {
    assert.deepEqual(validatePack(pack, Object.keys(ART)), []);
  });
}

test('Norwegian has Æ, Ø and Å at the end of the alphabet', () => {
  assert.deepEqual(LANGS.no.alphabet.slice(-3), ['Æ', 'Ø', 'Å']);
  assert.equal(LANGS.no.alphabet.length, 29);
});

test('Norwegian words start with the correct letter', () => {
  setLang('no');
  assert.equal(firstLetter('ærfugl'), 'Æ');
  assert.equal(firstLetter('øye'), 'Ø');
  assert.equal(firstLetter('ål'), 'Å');
  assert.equal(wordsFor('K')[0].word, 'katt');
});
