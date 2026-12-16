// The language system.
//
// Each language is one pack file in js/lang/. Register the pack in LANGS.
// The game asks this module for all language data. It does not read the
// pack files directly.

import no from './lang/no.js';
import en from './lang/en.js';
import { strokesFor } from './letters/strokes.js';

export const LANGS = { no, en };
export const DEFAULT_LANG = 'no';

let current = LANGS[DEFAULT_LANG];

export function setLang(code) {
  current = LANGS[code] || LANGS[DEFAULT_LANG];
  if (typeof document !== 'undefined') document.documentElement.lang = current.code === 'no' ? 'nb' : current.code;
  return current;
}

export function lang() {
  return current;
}

/** Give the screen text for a dotted key, for example t('games.trace'). */
export function t(key) {
  return key.split('.').reduce((obj, k) => (obj == null ? obj : obj[k]), current.ui) ?? key;
}

/** Make a letter or a word upper case with the rules of the language. */
export function upper(text) {
  return text.toLocaleUpperCase(current.code === 'no' ? 'nb' : current.code);
}

/** Give the first letter of a word, in upper case. */
export function firstLetter(word) {
  return upper([...word][0]);
}

/** Give all words that start with a letter. */
export function wordsFor(letter) {
  return current.words.filter((w) => firstLetter(w.word) === letter);
}

/** Give the example word for a letter, or null. */
export function exampleWord(letter) {
  return wordsFor(letter)[0] || null;
}

/** Give the letters of the alphabet that have stroke templates. */
export function drawableLetters() {
  return current.alphabet.filter((l) => strokesFor(l));
}

/** Pick a random item from a list. */
export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Check a language pack for problems. The tests use this function.
 * It gives a list of problem messages. An empty list means the pack is good.
 */
export function validatePack(pack, artIds) {
  const problems = [];
  const required = ['code', 'name', 'speechLangs', 'alphabet', 'letterNames', 'words', 'say', 'ui'];
  for (const key of required) if (!(key in pack)) problems.push(`missing field "${key}"`);
  if (problems.length) return problems;
  const locale = pack.code === 'no' ? 'nb' : pack.code;
  for (const l of pack.alphabet) {
    if (!pack.letterNames[l]) problems.push(`no letter name for ${l}`);
    if (!strokesFor(l)) problems.push(`no stroke template for ${l} (add it to js/letters/strokes.js)`);
  }
  for (const w of pack.words) {
    for (const ch of w.word.toLocaleUpperCase(locale)) {
      if (!pack.alphabet.includes(ch)) problems.push(`word "${w.word}" has letter "${ch}" that is not in the alphabet`);
    }
    if (artIds && !artIds.includes(w.art)) problems.push(`word "${w.word}" has unknown art "${w.art}"`);
  }
  for (const key of Object.keys(LANGS.no.ui)) {
    if (!(key in pack.ui)) problems.push(`missing ui text "${key}"`);
  }
  for (const key of Object.keys(LANGS.no.say)) {
    if (!(key in pack.say)) problems.push(`missing say text "${key}"`);
  }
  return problems;
}
